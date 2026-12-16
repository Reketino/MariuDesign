"use client";

import { useState } from "react";
import { useCurrency } from "@/lib/currency/CurrencyProvider";

type BuyProductButtonProps = {
    slug: string;
    amountNOK: number;
};

type CheckoutResponse = {
    url?: string | null;
    error?: string;
}

export default function BuyProductButton({
    slug,
    amountNOK,
}: BuyProductButtonProps) {
    const { currency, formatPrice } = useCurrency();

    const [isLoading, setIsLoading] = useState(false);
    const [error, setError] = useState<string | null>(null);

    async function handleCheckout() {
        setIsLoading(true);
        setError(null);

        try {
            const response = await fetch(
                `/api/checkout/${encodeURIComponent(slug)}`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                    },
                    body: JSON.stringify({
                        currency,
                    }),
                },
            );

            const data: CheckoutResponse = await response.json();

            if (!response.ok) {
                throw new Error(
                    data.error || "Failed to start checkout.",
                );
            }

            if (!data.url) {
                throw new Error(
                    "Checkout URL was not returned.",
                );
            }

            window.location.href = data.url;
        } catch (checkoutError) {
            console.error(
                "Checkout failed:",
                checkoutError,
            );

            setError(
                checkoutError instanceof Error
                    ? checkoutError.message
                    : "Failed to start checkout.",
            );

            setIsLoading(false);
        }
    }

    return (
        <div>
            <button
                type="button"
                onClick={handleCheckout}
                disabled={isLoading}
                className="
                w-full rounded-lg bg-white px-5 py-3.5 
                text-sm font-medium text-zinc-950 transition 
                hover:bg-zinc-200 disabled:cursor-not-allowed 
                disabled:opacity-50"
            >
                {isLoading
                    ? "Opening checkout..."
                    : `Buy for ${formatPrice(amountNOK)}`}
            </button>

            {error && (
                <p
                    role="alert"
                    className="mt-3 text-center text-xs text-red-400"
                >
                    {error}
                </p>
            )}
        </div>
    );
}