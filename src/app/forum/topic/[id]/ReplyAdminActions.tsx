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
    
}