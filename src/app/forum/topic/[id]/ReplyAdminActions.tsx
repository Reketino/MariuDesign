"use client";

import { useState, useTransition } from "react";

import { toggleReplyVisibilityAction } from "@/lib/forum/actions/topicModeration";

type ReplyAdminActionsProps = {
    replyId: string;
    topicId: string;
    isHidden: boolean;
};

export default function ReplyAdminActions({
    replyId,
    topicId,
    isHidden,
}: ReplyAdminActionsProps) {
    const [isPending, startTransition] = useTransition();
    const [error, setError] = useState<string | null>(null);

    function handleToggleVisibility() {
        setError(null);

        startTransition(async () => {
            try {
                await toggleReplyVisibilityAction(replyId, topicId);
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
        <div className="flex flex-wrap items-center gap-2">
            {isHidden && (
                <span className="
                    rounded-md border border-red-500/30 bg-red-500/10 
                    px-2 py-1 text-xs font-medium text-red-400
                    "
                >
                    Hidden
                </span>
            )}

            <button
                type="button"
                onClick={handleToggleVisibility}
                className="
            rounded-lg border border-red-500/30 px-3 py-1.5 
            text-xs font-medium text-red-400 transition-colors 
            hover:bg-red-500/10 disabled:cursor-not-allowed 
            disabled:opacity-50
            "
            >
                {isPending
                    ? "Updating..."
                    : isHidden
                        ? "Unhide reply"
                        : "Hide reply"}
            </button>

            {error && (
                <p role="alert" className="w-full text-xs text-red-400">
                    {error}
                </p>
            )}
        </div>
    );
}