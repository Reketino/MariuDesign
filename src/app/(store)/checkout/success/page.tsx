import Link from "next/link";

import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

import DownloadProductButton from "@/components/products/DownloadProductButton";
import ClearPurchasedCartItems from "@/components/cart/ClearPurchasedCartItems";

type SuccessPageProps = {
    searchParams: Promise<{
        session_id?: string;
    }>;
};

function CheckoutMessage({
    label,
    title,
    description,
}: {
    label: string;
    title: string;
    description: string;
}) {
    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100">
            <section className="mx-auto max-w-2xl px-6 py-24 text-center">
                <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
                    {label}
                </p>

                <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                    {title}
                </h1>

                <p className="mt-5 text-lg leading-8 text-zinc-400">
                    {description}
                </p>

                <Link
                    href="/shop"
                    className="
                    mt-8 inline-flex rounded-lg bg-white px-5 py-3
                    text-sm font-medium text-zinc-950
                    transition hover:bg-zinc-200
                "
                >
                    Back to store
                </Link>
            </section>
        </main>
    );
}

export default async function CheckoutSuccessPage({
    searchParams,
}: SuccessPageProps) {
    const { session_id: sessionId } = await searchParams;

    if (!sessionId) {
        return (
            <CheckoutMessage
                label="Checkout"
                title="Invalid checkout session"
                description="We could not find a valid Stripe checkout session."
            />
        );
    }

    const supabase = await createClient();

    const { data: { user } } = await supabase.auth.getUser();

    if (!user) {
        return (
            <main className="min-h-screen bg-zinc-950 text-zinc-100">
                <section className="mx-auto max-w-2xl px-6 py-24 text-center">
                    <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
                        Checkout
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                        Log in to access your purchase
                    </h1>

                    <p className="mt-5 text-lg leading-8 text-zinc-400">
                        You need to be logged in to access your purchased
                        products.
                    </p>

                    <Link
                        href="/login"
                        className="
                        mt-8 inline-flex rounded-lg 
                        bg-white px-5 py-3 text-sm 
                        font-medium text-zinc-950 
                        transition hover:bg-zinc-200"
                    >
                        Log in
                    </Link>
                </section>
            </main>
        );
    }

    let session;

    try {
        session = await stripe.checkout.sessions.retrieve(sessionId);
    } catch (error) {
        console.error(
            "Failed to retrieve Stripe checkout session:",
            error,
        );

        return (
            <main className="min-h-screen bg-zinc-950 text-zinc-100">
                <section className="mx-auto max-w-2xl px-6 py-24 text-center">
                    <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
                        Checkout
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                        Checkout error
                    </h1>

                    <p className="mt-5 text-lg leading-8 text-zinc-400">
                        We could not verify your Stripe checkout session.
                    </p>

                    <Link
                        href="/shop"
                        className="
                        mt-8 inline-flex rounded-lg 
                        bg-white px-5 py-3 text-sm 
                        font-medium text-zinc-950 
                        transition hover:bg-zinc-200"
                    >
                        Back to store
                    </Link>
                </section>
            </main>
        );
    }

    if (session.payment_status !== "paid") {
        return (
            <main className="min-h-screen bg-zinc-950 text-zinc-100">
                <section className="mx-auto max-w-2xl px-6 py-24 text-center">
                    <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
                        Payment processing
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                        Payment is still processing
                    </h1>

                    <p className="mt-5 text-lg leading-8 text-zinc-400">
                        Stripe has not confirmed the payment yet. Please wait
                        a moment and try again.
                    </p>

                    <Link
                        href="/shop"
                        className="
                        mt-8 inline-flex rounded-lg 
                        bg-white px-5 py-3 text-sm 
                        font-medium text-zinc-950 
                        transition hover:bg-zinc-200"
                    >
                        Back to store
                    </Link>
                </section>
            </main>
        );
    }

    const { data: order, error: orderError } = await supabaseAdmin
        .from("orders")
        .select(
            `
            id,
            status,
            total_amount,
            currency,
            stripe_checkout_session_id,
            order_items (
                product_id,
                products (
                    title,
                    slug
                )
            )
        `,
        )
        .eq("stripe_checkout_session_id", session.id)
        .eq("user_id", user.id)
        .maybeSingle();

    if (orderError) {
        console.error("Failed to fetch order:", orderError);

        return (
            <CheckoutMessage
                label="Checkout"
                title="Something went wrong"
                description="We could not retrieve your order. Please try again."
            />
        );
    }

    if (!order) {
        return (
            <CheckoutMessage
                label="Payment received"
                title="Thank you for your purchase"
                description="Your payment was successful, but we could not find your order yet. Please try again shortly."
            />
        );
    }

    if (order.status !== "paid") {
        return (
            <main className="min-h-screen bg-zinc-950 text-zinc-100">
                <section className="mx-auto max-w-2xl px-6 py-24 text-center">
                    <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
                        Payment received
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                        Payment received
                    </h1>

                    <p className="mt-5 text-lg leading-8 text-zinc-400">
                        Your payment was successful. We are just waiting for
                        the order confirmation to finish processing.
                    </p>

                    <p className="mt-4 text-xs text-zinc-600">
                        Order: {order.id}
                    </p>

                    <Link
                        href="/shop"
                        className="
                        mt-8 inline-flex rounded-lg 
                        bg-white px-5 py-3 text-sm 
                        font-medium text-zinc-950 
                        transition hover:bg-zinc-200"
                    >
                        Back to store
                    </Link>
                </section>
            </main>
        );
    }

    const products = order.order_items.flatMap((item) => {
        const product = Array.isArray(item.products)
            ? item.products[0]
            : item.products


        if (!product) {
            return [];
        }

        return [{
            productId: item.product_id,
            title: product.title,
            slug: product.slug,
        }];
    });

    if (products.length === 0) {
        return (
            <CheckoutMessage
                label="Payment received"
                title="Purchase complete"
                description="Your payment was successful, but we could not find the purchased products."
            />
        );
    }

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100">
            <ClearPurchasedCartItems
                productIds={products.map((product) => product.productId)}
            />

            <section className="mx-auto max-w-3xl px-6 py-24">
                <header className="text-center">
                    <p className="text-sm font-medium uppercase tracking-widest text-zinc-500">
                        Order complete
                    </p>

                    <h1 className="mt-4 text-4xl font-semibold tracking-tight text-white">
                        Thank you for your purchase.
                    </h1>

                    <p className="mt-5 text-lg leading-8 text-zinc-400">
                        Your payment was successful. Your digital product is ready
                        to download.
                    </p>
                </header>

                <div className="mt-10 space-y-6">
                    {products.map((product) => (
                        <article
                            key={product.productId}
                            className="rounded-xl border border-zinc-800 bg-zinc-950/60 p-5"
                        >
                            <p className="text-xs uppercase tracking-widest text-zinc-500">
                                Product
                            </p>

                            <h2 className="mt-2 font-medium text-white">
                                {product.title}
                            </h2>

                            <div className="mt-5 border-t border-zinc-800 pt-5">
                                <DownloadProductButton slug={product.slug} />
                            </div>
                        </article>
                    ))}
                </div>

                <div className="mt-8 rounded-xl border border-zinc-800 bg-zinc-900/50 p-5">
                    <div className="flex items-center justify-between">
                        <span className="text-sm text-zinc-400">
                            Total
                        </span>

                        <span className="text-lg font-semibold text-white">
                            {Number(order.total_amount).toFixed(2)}{" "}
                            {order.currency}
                        </span>
                    </div>

                    <p className="mt-4 text-xs text-zinc-600">
                        Order: {order.id}
                    </p>

                    <div className="mt-8 text-center">
                        <Link
                            href="/shop"
                            className="inline-flex text-sm text-zinc-500 transition hover:text-white"
                        >
                            Back to store
                        </Link>
                    </div>
                </div>
            </section>
        </main>
    );
}