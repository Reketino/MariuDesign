"use client";

import { useState } from "react";
import Link from "next/link";

import { createClient } from "@/lib/supabase/client";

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

            if (error) {
                setError("Unable to send the recovery email. Please try again.");
                return;
            }

            setSuccess("If an account exists with this email address, you will receive a password reset link shortly.");
        } catch {
            setError("Something went wrong. Please try again.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <main className="flex min-h-screen items-center justify-center bg-zinc-950 px-4 py-12 text-white">
            <section className="w-full max-w-md">
                <header className="mb-8 text-center">
                    <Link
                        href="/"
                        className="text-2xl font-semibold tracking-tight"
                    >
                        Mariudesign
                    </Link>

                    <p className="mt-3 text-sm text-zinc-400">
                        Recover access to your account.
                    </p>
                </header>

                <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl sm:p-8">
                    <header className="mb-6">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Forgot password?
                        </h1>

                        <p className="mt-2 text-sm leading-6 text-zinc-400">
                            Enter your email address and we will send you a
                            link to reset your password.
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="email"
                                className="mb-2 block text-sm font-medium text-zinc-200"
                            >
                                Email address
                            </label>

                            <input
                                id="email"
                                name="email"
                                type="email"
                                autoComplete="email"
                                placeholder="you@example.com"
                                value={email}
                                onChange={(event) =>
                                    setEmail(event.target.value)
                                }
                                required
                                className="
                                    w-full rounded-xl border border-zinc-700 
                                    px-4 py-3 bg-zinc-950 text-sm text-white    
                                    outline-none transition placeholder:text-zinc-600 
                                    focus:ring-2 focus:border-zinc-400 focus:ring-zinc-700
                            "
                            />
                        </div>

                        {error && (
                            <p
                                role="alert"
                                className="rounded-xl border border-red-900/70 bg-red-950/40 px-4 py-3 text-sm text-red-300"
                            >
                                {error}
                            </p>
                        )}

                        {success && (
                            <p
                                role="status"
                                className="rounded-xl border border-emerald-900/70 bg-emerald-950/40 px-4 py-3 text-sm text-emerald-300"
                            >
                                {success}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={loading}
                            className="
                                    w-full rounded-xl bg-white 
                                    px-4 py-3 text-sm font-semibold 
                                    transition text-zinc-950 hover:bg-zinc-200 
                                    disabled:cursor-not-allowed disabled:opacity-60
                                "
                        >
                            {loading ? "Sending email..." : "Send reset link"}
                        </button>
                    </form>

                    <p className="mt-6 text-center text-sm text-zinc-400">
                        Remember your password?{" "}
                        <Link
                            href="/login"
                            className="font-medium text-white underline-offset-4 hover:underline"
                        >
                            Sign in
                        </Link>
                    </p>
                </section>
            </section>
        </main>
    );
}