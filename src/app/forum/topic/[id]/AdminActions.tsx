"use client";

import { useState, useTransition } from "react";
import {
    toggleTopicPinAction,
    toggleTopicLockAction,
    toggleTopicVisibilityAction,
} from "@/lib/forum/actions/topicModeration";

type AdminActionsProps = {
    topicId: string;
    isPinned: boolean;
    isLocked: boolean;
    isHidden: boolean;
};

export default function AdminActions({
    topicId,
    isPinned,
    isLocked,
    isHidden,
}: AdminActionsProps) {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function handleAction(action: () => Promise<void>) {
        setError(null);

        startTransition(async () => {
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

            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAction(() =>
                        toggleTopicPinAction(topicId),
                    )}
                    className="
                        rounded-lg border border-neutral-700
                        px-4 py-2 text-sm font-medium
                        text-neutral-300 transition-colors
                        hover:bg-neutral-800
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                    "
                >
                    {isPinned ? "Unpin topic" : "Pin topic"}
                </button>

                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAction(() =>
                        toggleTopicLockAction(topicId)
                    )}
                    className="
                        rounded-lg border border-neutral-700
                        px-4 py-2 text-sm font-medium
                        text-neutral-300 transition-colors
                        hover:bg-neutral-800
                        disabled:cursor-not-allowed
                        disabled:opacity-50
                "
                >
                    {isLocked ? "Unlock topic" : "Lock topic"}
                </button>

                <button
                    type="button"
                    disabled={isPending}
                    onClick={() => handleAction(() =>
                        toggleTopicVisibilityAction(topicId)
                    )}
                    className="
                        rounded-lg border border-red-500/30 
                        px-4 py-2 text-sm font-medium 
                        text-red-400 transition-colors 
                        hover:bg-red-500/10 
                        disabled:cursor-not-allowed 
                        disabled:opacity-50
                    "
                >
                    {isHidden ? "Unhide topic" : "Hide topic"}
                </button>
            </div>

            {error && (
                <p role="alert"
                    className="mt-3 text-sm text-red-400"
                >
                    {error}
                </p>
            )}

            {isPending && (
                <p className="mt-3 text-sm text-neutral-500">
                    Updating topic...
                </p>
            )}
        </section>
    );
}