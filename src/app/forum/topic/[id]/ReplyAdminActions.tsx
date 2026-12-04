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
        
    </div>
)
}