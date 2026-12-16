import { NextResponse } from "next/server";

import {
    SUPPORTED_CURRENCIES,
    type Currency,
} from "@/lib/currency/config";

import { getExchangeRates } from "@/lib/currency/exchangeRates";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { error } from "console";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

type CheckoutRequestBody = {
  currency?: unknown;
};

function isCurrency(value: unknown): value is Currency {
  return (
    typeof value === "string" &&
    SUPPORTED_CURRENCIES.includes(value as Currency)
  );
}

export async function POST(request: Request, { params }: RouteContext) {
  const { slug } = await params;

  let body: CheckoutRequestBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Unsupported currency." },
      { status: 400 },
    );
  }

  const currency = body.currency;

  if (!isCurrency(currency)) {
    return NextResponse.json(
      { error: "Unsupported currency." },
      { status: 400 },
    );
  }

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "You must be logged in to purchase a product." },
      { status: 401 },
    );
  }

  const { data: product, error: productError } = await supabase
    .from("products")
    .select(
      `
            id,
            title,
            slug,
            status,
            product_prices (
                id,
                currency,
                amount,
                created_at
            )
        `,
    )
    .order("created_at", {
      referencedTable: "product_prices",
      ascending: false,
    })
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (productError || !product) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 },
    );
  }

  const price = product.product_prices?.find(
    (item) => item.currency.toUpperCase() === "NOK",
  );

  if (!price) {
    return NextResponse.json(
      { error: "This product does not have a price." },
      { status: 400 },
    );
  }

  const originalAmountNOK = Number(price.amount);

  if (!Number.isFinite(originalAmountNOK) || originalAmountNOK <= 0) {
    return NextResponse.json(
      { error: "Invalid product price." },
      { status: 400 },
    );
  }

  let exchangeRate = 1;

  if (currency !== "NOK") {
    try {
      const exchangeRates = await getExchangeRates();
      const rate = exchangeRates.rates[currency];

      if (
          typeof rate !== "number" ||
          !Number.isFinite(rate) ||
          rate <= 0
      ) {
        throw new Error(`Invalid exchange rate for ${currency}.`)
      }

      exchangeRate = rate;
    } catch (error) {
      console.error("Failed to get exchange rate:", error)

      return NextResponse.json(
        { error: "Exchange rate is currently unavailable. Please try again." },
        { status: 503 },
      );
    }
  }

  const unitAmount = Math.round(originalAmountNOK * exchangeRate * 100);

  if (!Number.isSafeInteger(unitAmount) || unitAmount <= 0) {
    return NextResponse.json(
      { error: "Invalid converted product price." },
      { status: 400 },
    );
  }

  const chargedAmount = unitAmount / 100;

  const { data: order, error: orderError } = await supabase
    .from("orders")
    .insert({
      user_id: user.id,
      status: "pending",
      currency: price.currency,
      total_amount: chargedAmount,
      original_total_nok: originalAmountNOK,
      exchange_rate: exchangeRate,
    })
    .select("id")
    .single();

  if (orderError || !order) {
    console.error("Failed to create order:", orderError);

    return NextResponse.json(
      { error: "Failed to create order." },
      { status: 500 },
    );
  }

  const { error: orderItemError } = await supabase.from("order_items").insert({
    order_id: order.id,
    product_id: product.id,
    price: chargedAmount,
    currency: price.currency,
    original_price_nok: originalAmountNOK,
  });

  if (orderItemError) {
    console.error("Failed to create order item:", orderItemError);

    await supabase
    .from("orders")
    .delete()
    .eq("id", order.id);

    return NextResponse.json(
      { error: "Failed to create order item." },
      { status: 500 },
    );
  }

  try {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";

    const session = await stripe.checkout.sessions.create({
      mode: "payment",

      line_items: [
        {
          price_data: {
            currency: currency.toLowerCase(),
            product_data: {
                name: product.title,
            },
            unit_amount: unitAmount,
          },
          quantity: 1,
        },
      ],

      metadata: {
        order_id: order.id,
        product_id: product.id,
        user_id: user.id,
      },

      success_url:
        `${siteUrl}/checkout/success` + 
        `?session_id={CHECKOUT_SESSION_ID}`,

      cancel_url: `${siteUrl}/${encodeURIComponent(product.slug)}`,
    });

    const { error: updateError } = await supabase
      .from("orders")
      .update({
        stripe_checkout_session_id: session.id,
      })
      .eq("id", order.id);

    if (updateError) {
      console.error("failed to save Stripe checkout session:", updateError);

      try {
          await stripe.checkout.sessions.expire(session.id);
      } catch (expireError) {
        console.error("Failed to exoire Stripe session:", expireError);
      }

      await supabase
      .from("order_items")
      .delete()
      .eq("order_id", order.id);

      await supabase
      .from ("orders")
      .delete()
      .eq("id", order.id);

      return NextResponse.json(
        { error: "Failed to prepare checkout." },
        { status: 500 },
      );
    }

    return NextResponse.json({
      url: session.url,
    });
  } catch (error) {
    console.error("Failed to create Stripe checkout session:", error);

    await supabase
      .from("order_items")
      .delete()
      .eq("order_id", order.id);

    await supabase
      .from("orders")
      .delete()
      .eq("id", order.id);

    return NextResponse.json(
      { error: "Failed to create checkout session." },
      { status: 500 },
    );
  }
}
