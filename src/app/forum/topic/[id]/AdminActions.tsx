"use client";

import { useState, useTransition } from "react";
import {
    toggleTopicPinAction,
    toggleTopicLockAction,
} from "@/lib/forum/actions/topicModeration";

type AdminActionsProps = {
    topicId: string;
    isPinned: boolean;
    isLocked: boolean;
};

export default function AdminActions({
    topicId,
    isPinned,
    isLocked,
}: AdminActionsProps) {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function handleAction(action: () => Promise<void>) {
        setError(null);

        startTransition (async () => {
            try {
                await action();
            } catch (error) {
                setError(
                    error instanceof Error
                        ? error.message
                        : "Something went wrong.",
                );
            }
        });
    }

    return (
        <section 
        aria-label="Topic moderation"
        className="rounded-xl border border-amber-500/20 bg-amber-500/5 p-4">
            <h2 className="mb-3 text-sm font-semibold text-amber-400">
                Admin controls
            </h2>
        </section>
    )
}