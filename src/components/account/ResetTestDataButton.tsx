"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ResetTestDataButton() {
    const router = useRouter();

    const [isLoading, setIsLoading] = useState(false);
    const [message, setMessage] = useState<string | null>(null);
    const [error, setError] = useState<string | null>(null);

    async function handleReset() {
        const confirmed = window.confirm(
            "Are you sure you want to reset all test purchases? This action cannot be undone.",
        );

        if (!confirmed) return;

        setIsLoading(true);
        setMessage(null);
        setError(null);

        try {
            const response = await fetch("/api/admin/test-reset", {
                method: "POST",
            });

            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(
                    result.error ?? "Could not reset test data."
                );
            }

            setMessage(
                `Successfully deleted ${result.deletedOrders ?? result.deleteOrders ?? 0} orders and ${
                    result.deletedOrderItems ?? result.deleteOrderItems ?? 0
                } order items.`,
            );

            router.refresh();
        } catch (err) {
            setError(
                err instanceof Error
                ? err.message
                : "Something went wrong.",            
            );
        } finally {
            setIsLoading(false);
        }
    }

    return (
        <section className="mt-6 rounded-lg border border-red-500/20 bg-red-500/5 p-4">
            <div>
                <p className="text-sm font-semibold text-red-300">
                    Test environment
                </p>

                <p className="mt-1 text-xs leading-5 text-zinc-400">
                    Reset all purchases belonging to this test account.
                    Your account and products will not be deleted.
                </p>
            </div>

            <button
                type="button"
                disabled={isLoading}
                className="
                    mt-4 inline-flex items-center justify-center
                    rounded-lg border border-red-500/30
                    px-4 py-2.5 bg-red-500/10
                    text-sm font-medium text-red-300
                    transition hover:bg-red-500/20
                    disabled:cursor-not-allowed disabled:opacity-50
                "
            >
                {isLoading ? "Resetting..." : "Reset test data"}
            </button>

            {message && (
                <p role="status"
                   className="mt-3 text-sm text-emerald-400"
                >
                    {message}
                </p>    
                )}

                {error && (
                    <p role="alert"
                        className="mt-3 text-sm text-red-400"
                    >
                        {error}
                    </p>
                )}
        </section>
    );
}