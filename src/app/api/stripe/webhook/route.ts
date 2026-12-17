import { NextResponse } from "next/server";
import Stripe from "stripe";

import { stripe } from "@/lib/stripe/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

type StripeOrder = {
  id: string;
  status: string;
  currency: string;
  total_amount: number;
  stripe_checkout_session_id: string | null;
};

async function markOrderAsPaid(
  session: Stripe.Checkout.Session,
): Promise<void> {
  const orderId = session.metadata?.order_id;

  if (!orderId) {
      throw new Error("Stripe checkout session is missing order_id metadata.");
    }

    const { data: order, error: orderError } = await supabaseAdmin
    .from("orders")
    .select("id, status, currency, total_amount, stripe_checkout_session_id")
    .eq("id", orderId)
    .single()

    if (orderError || !order) {
      throw new Error(`Order ${orderId} could not be found.`);
    }

    if (order.status === "paid") {
      console.log(`Order ${orderId} is already paid.`);
      return;
    }

    if (order.status !== "pending") {
      console.warn(`Order ${orderId} cannot be marked as paid. Current status: ${order.status}`);
      return;
    }

    if (order.stripe_checkout_session_id !== session.id) {
      throw new Error(`Stripe session ID mismatch for order ${orderId}.`);
    }

    if (session.payment_status !== "paid") {
      console.log(`Order ${orderId} is not paid yet. Payment status: ${session.payment_status}`);
      return;
    }

    const orderCurrency = order.currency.toUpperCase();
    const stripeCurrency = session.currency?.toUpperCase();

    if (orderCurrency !== stripeCurrency) {
      throw new Error(`Currency mismatch for order ${orderId}. Expected ${orderCurrency}, received ${stripeCurrency}.`);
    }

    const expectedAmount = Math.round(Number(order.total_amount) * 100);

    const stripeAmount = session.amount_total;

    if (!Number.isSafeInteger(expectedAmount) ||
        stripeAmount === null ||
        stripeAmount !== expectedAmount
      ) {
        throw new Error(`Payment amount mismatch for order ${orderId}. Expected ${expectedAmount}, received ${stripeAmount}.`);
  }

  const {error: updateError } = await supabaseAdmin
      .from("orders")
      .update({ status: "paid" })
      .eq("id", orderId)
      .eq("status", "pending")
      .eq("stripe_checkout_session_id", session.id);

  if (updateError) {
    throw new Error(`Failed to mark order ${orderId} as paid: ${updateError.message}`);
  }

  console.log(`Order ${orderId} marked as paid (${stripeAmount / 100} ${stripeCurrency}).`);
}

async function markOrderAsFailed(
  session: Stripe.Checkout.Session
): Promise<void> {
  const orderId = session.metadata?.order_id

  if (!orderId) {
    console.warn("Failed Stripe session is missing order_id metadata.");
    return;
  }

  const { error } = await supabaseAdmin
      .from("orders")
      .update({ status: "failed" })
      .eq("id", orderId)
      .eq("stripe_checkout_session_id", session.id)
      .eq("status", "pending");
  
  if (error) {
    throw new Error(`Failed to update order ${orderId}: ${error.message}`);
  }

  console.log(`Order ${orderId} marked as failed`);
}

export async function POST(request: Request) {
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!webhookSecret) {
    console.error("Missing STRIPE_WEBHOOK_SECRET");

    return NextResponse.json(
      { error: "Webhook configuration error." },
      { status: 500 },
    );
  }
  const body = await request.text();

  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json(
      { error: "Missing Stripe signature." },
      { status: 400 },
    );
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body, 
      signature, 
      webhookSecret
    );
  } catch (error) {
    console.error("Failed to verify Stripe webhook:", error);

    return NextResponse.json(
      { error: "Invalid Stripe webhook signature." },
      { status: 400 },
    );
  }

  try {
    switch (event.type) {
        case "checkout.session.completed":
        case "checkout.session.async_payment_succeeded": {    
          const session = event.data.object;

          const orderId = session.metadata?.order_id;

        if (!orderId) {
          console.error("Stripe checkout session is missing order_id metadata.");

          return NextResponse.json(
            { error: "Missing order metadata." },
            { status: 400 },
          );
        }

        const { error } = await supabaseAdmin
          .from("orders")
          .update({ status: "paid" })
          .eq("id", orderId)
          .eq("status", "pending");

        if (error) {
          console.error("Failed to mark order as paid:", error);

          return NextResponse.json(
            { error: "Failed to update order." },
            { status: 500 },
          );
        }

        console.log(`Order ${orderId} marked as paid.`);

        break;
      }
      case "checkout.session.expired": {
        const session = event.data.object;

        const orderId = session.metadata?.order_id;

        if (!orderId) {
          console.warn("Expired Stripe session is missing order_id metadata.");

          break;
        }

        const { error } = await supabaseAdmin
          .from("orders")
          .update({
            status: "failed",
          })
          .eq("id", orderId)
          .eq("status", "pending");

        if (error) {
          console.error("Failed to mark expired order:", error);

          return NextResponse.json(
            { error: "Failed to update expired order." },
            { status: 500 },
          );
        }

        console.log(`Order ${orderId} marked as failed.`);

        break;
      }

      default:
        console.log(`Unhandled Stripe event: ${event.type}`);
    }

    return NextResponse.json({
      received: true,
    });
  } catch (error) {
    console.error("Stripe webhook processing failed:", error);

    return NextResponse.json(
      { error: "Webhook processing failed." },
      { status: 500 },
    );
  }
}
