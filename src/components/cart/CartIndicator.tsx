"use client";

import Link from "next/link";
import { GiShoppingCart } from "react-icons/gi";

import { useCart } from "@/lib/cart/CartProvider";

export default function CartIndicator() {
    const { itemCount, isHydrated } = useCart();

    return (
        <Link
            href="/cart"
            aria-label={
                isHydrated
                    ? `Shopping cart with ${itemCount} products`
                    : "Shopping cart"
            }
            className="               
                relative inline-flex items-center gap-2
                text-sm text-zinc-400 transition-colors
                hover:text-white
            "
        >
            <GiShoppingCart
                size={22}
                aria-hidden="true"
            />

            <span>Cart</span>

            {isHydrated && itemCount > 0 && (
                <span
                    className="
                        absolute -right-3 -top-2
                        flex h-5 min-w-5 items-center justify-center
                        rounded-full bg-amber-400 px-1
                        text-xs font-bold text-zinc-950
                    "
                >
                    {itemCount}
                </span>
            )}

        </Link>
    )
}