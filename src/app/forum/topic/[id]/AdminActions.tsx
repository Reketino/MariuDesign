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
        })
    }

    return (
        
    )
}