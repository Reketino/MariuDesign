"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import { createClient } from "../supabase/client";

export default function ResetPasswordForm() {
    const router = useRouter();

    const [password, setPassword] = useState("");
    const [confirmPassword, setConfirmPassword] = useState("");
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
        event.preventDefault();

        setError("");

        if (password.length < 8) {
            setError("Your password must be at least 8 characters long.");
            return;
        }

        if (password !== confirmPassword) {
            setError("Your passwords do not match");
            return;
        }

        setLoading(true);

        try {
            const supabase = createClient();

            const {
                data: { user },
                error: useError,
            } = await supabase.auth.getUser();

            if (useError || !user) {
                setError("Your password reset session has expired. Please request a new link.");
                return;
            }

            const { error: updateError} =
                await supabase.auth.updateUser({
                    password,
                });

            if (updateError) {
                setError(updateError.message);
                return;
            }

            router.push("/login?password=updated");
            router.refresh();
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
                    Secure your account with a new password.
                </p>
                </header>

                <section className="rounded-2xl border border-zinc-800 bg-zinc-900/70 p-6 shadow-2xl sm:p-8">
                    <header className="mb-6">
                        <h1 className="text-2xl font-semibold tracking-tight">
                            Reset password
                        </h1>

                        <p className="mt-2 text-sm text-zinc-400">
                            Choose a new password for your account.
                        </p>
                    </header>

                    <form onSubmit={handleSubmit} className="space-y-5">
                        <div>
                            <label
                                htmlFor="password"
                                className="mb-2 block text-sm font-medium text-zinc-200"
                            >
                                New password
                            </label>

                            <input
                                id="password"
                                name="password"
                                type="password"
                                autoComplete="new-password"
                                placeholder="Enter new password"
                                value={password}
                                onChange={(event) => 
                                    setPassword(event.target.value)
                                }
                                minLength={8}
                                required
                                
                        </div>
                    </form>
                </section>
            </section>
        </main>
    )
}