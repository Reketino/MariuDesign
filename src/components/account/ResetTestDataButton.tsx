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
                
            </div>
        </section>
    )
}