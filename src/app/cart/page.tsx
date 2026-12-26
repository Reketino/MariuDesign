"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/lib/cart/CartProvider";
import { useCurrency } from "@/lib/currency/CurrencyProvider";

import FormattedPrice from "@/components/currency/FormattedPrice";

type CheckoutResponse = {
    url?: string;
    error?: string;
};

export default function CartPage() {
    const {
        items,
        itemCount,
        totalNOK,
        isHydrated,
        removeItem,
        clearCart,
    } = useCart();

    const { currency } = useCurrency();

    const [isCheckingOut, setIsCheckingOut] = useState(false);
    const [checkoutError, setCheckoutError] = useState<string | null>(null);

    async function handleCheckout(): Promise<void> {
        if (items.length === 0 || isCheckingOut) {
            return;
        }

        setIsCheckingOut(true);
        setCheckoutError(null);

        try {
            const response = await fetch("/api/checkout/cart", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json",
                },
                body: JSON.stringify({
                    productIds: items.map((item) => item.productId),
                    currency,
                }),
            });

            const data: CheckoutResponse = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error ?? "Unable to start checkout. Please try again.",
                );
            }

            if (!data.url) {
                throw new Error("Checkout URL was not returned.");
            }

            window.location.assign(data.url);
        } catch (error) {
            console.error("Cart checkout failed:", error);

            setCheckoutError(
                error instanceof Error
                    ? error.message
                    : "Something went wrong. Please try again.",
            );

            setIsCheckingOut(false);
        }
    }

    if (!isHydrated) {
        return (
            <main className="min-h-screen bg-zinc-950 px-6 py-16 text-zinc-100">
                <div className="mx-auto max-w-5xl">
                    <p className="text-zinc-400">
                        Loading your cart...
                    </p>
                </div>
            </main>
        );
    }

    if (items.length === 0) {
        return (
            <main className="min-h-screen bg-zinc-950 px-6 py-16 text-zinc-100">
                <section className="mx-auto flex max-w-5xl flex-col items-center text-center">
                    <h1 className="text-3xl font-semibold tracking-tigh">
                        Your cart is empty
                    </h1>

                    <p className="mt-4 text-zinc-400">
                        You haven&apos;t added any products to your cart yet.
                    </p>

                    <Link
                        href="/shop"
                        className="                            
                            mt-8 rounded-lg bg-white px-6 py-3
                            text-sm font-medium text-black
                            transition hover:bg-zinc-200
                        "
                    >
                        Continue shopping
                    </Link>
                </section>
            </main>
        );
    }

    return (
        <main className="min-h-screen bg-zinc-950 px-6 py-12 text-zinc-100">
            <div className="mx-auto max-w-5xl">
                <header className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                        <h1 className="text-3xl font-semibold tracking-tight">
                            Shopping cart
                        </h1>

                        <p className="mt-2 text-sm text-zinc-400">
                            {itemCount} {itemCount === 1 ? "item" : "items"} in your cart
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={clearCart}
                        disabled={isCheckingOut}
                        className="
                            text-sm text-zinc-500 transition
                            disabled:cursor-not-allowed hover:text-red-400
                            disabled:opacity-50
                        "
                    >
                        Clear cart
                    </button>
                </header>

                <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_320px]">
                    <section
                        aria-label="Cart items"
                        className="space-y-4"
                    >
                        {items.map((item) => (
                            <article
                                key={item.productId}
                                className="
                                    flex gap-5 rounded-xl border
                                    p-4 bg-zinc-900/50 border-zinc-800
                                "
                            >
                                <Link
                                    href={`/products/${item.slug}`}
                                    className="
                                        relative h-24 w-24 shrink-0
                                        overflow-hidden rounded-lg
                                        bg-zinc-800
                                    "
                                >
                                    {item.imageUrl ? (
                                        <Image
                                            src={item.imageUrl}
                                            alt={item.title}
                                            fill
                                            sizes="96px"
                                            className="object-cover"
                                        />
                                    ) : (
                                        <div className="
                                                flex h-full items-center
                                                justify-center text-xs
                                              text-zinc-500
                                            "
                                        >
                                            No image
                                        </div>
                                    )}
                                </Link>

                                <div className="flex min-w-0 flex-1 flex-col justify-between">
                                    <div>
                                        <Link
                                            href={`/products/${item.slug}`}
                                            className="font-medium text-white transition hover:text-zinc-300">
                                            {item.title}
                                        </Link>

                                        <p className="mt-2 text-sm text-zinc-400">
                                            Digital download
                                        </p>
                                    </div>

                                    <button
                                        type="button"
                                        onClick={() => removeItem(item.productId)}
                                        disabled={isCheckingOut}
                                        className="
                                            mt-3 w-fit text-sm text-zinc-500
                                            transition hover:text-red-400
                                            disabled:cursor-not-allowed
                                            disabled:opacity-50
                                        "
                                        aria-label={`Remove ${item.title} from cart`}
                                    >
                                        Remove
                                    </button>
                                </div>

                                <div className="shrink-0 text-right">
                                    <p className="font-semibold text-white">
                                        <FormattedPrice amountNOK={item.priceNOK} />
                                    </p>
                                </div>
                            </article>
                        ))}

                        <Link
                            href="/shop"
                            className="inline-block pt-3 text-sm text-zinc-400 transition hover:text-white"
                        >
                            ← Continue shopping
                        </Link>
                    </section>

                    <aside className="h-fit rounded-xl border border-zinc-800 bg-zinc-900/50 p-6">
                        <h2 className="text-lg font-semibold">
                            Order summary
                        </h2>

                        <div className="mt-6 flex items-center justify-between text-sm text-zinc-400">
                            <span>Subtotal ({itemCount} items)</span>

                            <span className="text-white">
                                <FormattedPrice amountNOK={totalNOK} />
                            </span>
                        </div>

                        <div className="mt-4 flex items-center justify-between border-t border-zinc-800 pt-4">
                            <span className="font-medium">
                                Total
                            </span>

                            <span className="text-xl font-semibold">
                                <FormattedPrice amountNOK={totalNOK} />
                            </span>
                        </div>

                        <p className="mt-4 text-xs leading-5 text-zinc-500">
                            Secure digital download. Your products will be
                            available after successful payment.
                        </p>

                        {checkoutError && (
                            <p role="alert"
                                className="mt-4 text-sm text-red-400"
                            >
                                {checkoutError}
                            </p>
                        )}

                        <button
                            type="button"
                            onClick={handleCheckout}
                            disabled={isCheckingOut || items.length === 0}
                            className="
                                mt-6 w-full rounded-lg bg-white px-6 py-3
                                font-medium text-black hover:bg-zinc-200 
                                transition
                                disabled:cursor-not-allowed
                                disabled:opacity-50
                            "
                        >
                            {isCheckingOut
                                ? "Redirecting to checkout..."
                                : "Proceed to checkout"
                            }
                        </button>
                    </aside>
                </div>
            </div>
        </main>
    );
}