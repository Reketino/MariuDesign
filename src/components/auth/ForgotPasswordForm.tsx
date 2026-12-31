"use client";

import { useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/server";

export default function ForgotPasswordForm() {
    const [email, setEmail] = useState("");
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");
        setSuccess("");
        setLoading(true);

        try {
            const supabase = createClient();

            const { error } = await supabase.auth.resetPasswordForEmail(
                email.trim(),
                { redirectTo: `${window.location.origin}/auth/callback?next=/reset-password` },
            );
        }
    }
}