
import Link from "next/link";
import { redirect } from "next/navigation";

import DownloadProductButton from "@/components/products/DownloadProductButton";
import ResetTestDataButton from "@/components/account/ResetTestDataButton";
import LogoutButton from "@/components/auth/LogoutButton";

import { createClient } from "@/lib/supabase/server";

export default async function AccountPage() {
    const supabase = await createClient();

    const {
        data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
        redirect("/login");
    }

    const { data: profile, error: profileError } = await supabase
        .from("profiles")
        .select("username, role")
        .eq("id", user.id)
        .maybeSingle();

    if (profileError) {
        console.error("Failed to fetch account profile:", profileError);
    }

    const { data: orders, error: ordersError } = await supabase
        .from("orders")
        .select(`
            id,
            status,
            total_amount,
            currency,
            created_at,
            original_total_nok,
            exchange_rate,
            exchange_rate_date,
            order_items (
                product_id,
                products (
                    title,
                    slug
                )
            )
        `)
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });

    if (ordersError) {
        console.error("Failed to fetch account orders:", ordersError);
    }

    const purchases = orders?.filter(
        (order) => order.status === "paid",
    ) ?? [];

    const formatAmount = (amount: number, currency: string) => {
        return new Intl.NumberFormat("en-GB", {
            style: "currency",
            currency,
        }).format(amount);
    };

    const formatDate = (date: string) => {
        return new Intl.DateTimeFormat("en-GB", {
            day: "2-digit",
            month: "short",
            year: "numeric",
        }).format(new Date(date));
    };

    return (
        <main className="min-h-screen bg-zinc-950 text-zinc-100">
            <section className="mx-auto max-w-5xl px-6 py-12 lg:py-16">
                <header>
                    <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                        Account
                    </p>

                    <h1 className="mt-3 text-4xl font-semibold tracking-tight text-white">
                        Your account
                    </h1>

                    <p className="mt-3 text-zinc-400">
                        Manage your purchases and access your digital products.
                    </p>
                </header>

                <div className="mt-10 grid gap-6 lg:grid-cols-[1fr_2fr]">
                    <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
                        <h2 className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                            Account details
                        </h2>

                        <div className="mt-4">
                            <div className="flex flex-wrap items-center gap-2">
                                <p className="text-sm font-medium text-white">
                                    {profile?.username
                                        ? `@${profile.username}`
                                        : "Username not set"}
                                </p>

                                {profile?.role === "admin" && (
                                    <span className="rounded-full border border-sky-500/30 bg-sky-500/10 px-2 py-0.5 text-xs font-medium text-sky-300">
                                        Admin
                                    </span>
                                )}
                            </div>

                            <p className="mt-2 break-all text-sm text-zinc-400">
                                {user.email}
                            </p>
                        </div>

                        <div className="mt-6">
                            <LogoutButton />
                        </div>

                        {process.env.NODE_ENV !== "production" &&
                            user.id === process.env.MARIUDESIGN_TEST_USER_ID && (
                                <ResetTestDataButton />
                            )}
                    </section>

                    <section className="rounded-xl border border-zinc-800 bg-zinc-900/40 p-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-xs font-medium uppercase tracking-widest text-zinc-500">
                                    Purchase history
                                </p>

                                <h2 className="mt-2 text-xl font-semibold text-white">
                                    Your products
                                </h2>
                            </div>

                            <span className="text-sm text-zinc-500">
                                {purchases.length}{" "}
                                {purchases.length === 1
                                    ? "purchase"
                                    : "purchases"}
                            </span>
                        </div>

                        {purchases.length === 0 ? (
                            <div className="mt-8 rounded-lg border border-dashed border-zinc-800 p-8 text-center">
                                <p className="text-sm text-zinc-500">
                                    You have not purchased any products yet.
                                </p>

                                <Link
                                    href="/shop"
                                    className="mt-4 inline-flex text-sm font-medium text-white transition hover:text-zinc-300"
                                >
                                    Browse the store
                                </Link>
                            </div>
                        ) : (
                            <div className="mt-6 space-y-4">
                                {purchases.map((order) => (
                                    <article
                                        key={order.id}
                                        className="rounded-lg border border-zinc-800 bg-zinc-950/60 p-5"
                                    >
                                        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                                            <div>
                                                <p className="text-xs text-zinc-500">
                                                    Order reference
                                                </p>

                                                <p className="mt-1 font-mono text-xs text-zinc-400">
                                                    {order.id}
                                                </p>

                                                <p className="mt-2 text-xs text-zinc-500">
                                                    Purchased {formatDate(order.created_at)}
                                                </p>
                                            </div>

                                            <span className="w-fit rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
                                                Paid
                                            </span>
                                        </div>

                                        <div className="mt-5 border-t border-zinc-800 pt-4">
                                            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-zinc-500">
                                                Purchased products
                                            </p>

                                            <div className="space-y-4">
                                                {order.order_items?.map((item) => {
                                                    const product = Array.isArray(
                                                        item.products,
                                                    )
                                                        ? item.products[0]
                                                        : item.products;

                                                    if (!product) {
                                                        return null;
                                                    }

                                                    return (
                                                        <div
                                                            key={item.product_id}
                                                            className="rounded-lg border border-zinc-800 p-4"
                                                        >
                                                            <Link
                                                                href={`/products/${product.slug}`}
                                                                className="font-medium text-white transition hover:text-zinc-300"
                                                            >
                                                                {product.title}
                                                            </Link>

                                                            <div className="mt-4">
                                                                <DownloadProductButton
                                                                    slug={product.slug}
                                                                />
                                                            </div>
                                                        </div>
                                                    );
                                                })}
                                            </div>
                                        </div>

                                        <div className="mt-5 border-t border-zinc-800 pt-4">
                                            <p className="mb-3 text-xs font-medium uppercase tracking-widest text-zinc-500">
                                                Payment details
                                            </p>

                                            <p className="mb-4 text-xl font-semibold text-white">
                                                {formatAmount(
                                                    Number(order.total_amount),
                                                    order.currency,
                                                )}
                                            </p>

                                            <dl className="grid gap-3 text-sm sm:grid-cols-2">
                                                <div>
                                                    <dt className="text-xs text-zinc-500">
                                                        Original price
                                                    </dt>

                                                    <dd className="mt-1 text-zinc-300">
                                                        {order.original_total_nok !== null
                                                            ? formatAmount(
                                                                Number(order.original_total_nok),
                                                                "NOK",
                                                            )
                                                            : "Not available"}
                                                    </dd>
                                                </div>

                                                <div>
                                                    <dt className="text-xs text-zinc-500">
                                                        Exchange rate
                                                    </dt>

                                                    <dd className="mt-1 text-zinc-300">
                                                        {order.exchange_rate !== null
                                                            ? Number(order.exchange_rate).toFixed(6)
                                                            : "Not available"}
                                                    </dd>
                                                </div>

                                                <div>
                                                    <dt className="text-xs text-zinc-500">
                                                        Exchange rate date
                                                    </dt>

                                                    <dd className="mt-1 text-zinc-300">
                                                        {order.exchange_rate_date
                                                            ? formatDate(order.exchange_rate_date)
                                                            : "Not available"}
                                                    </dd>
                                                </div>
                                            </dl>
                                        </div>
                                    </article>
                                ))}
                            </div>
                        )}
                    </section>
                </div>
            </section>
        </main>
    );
}
