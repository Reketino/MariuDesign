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
                    ?`Shopping cart with ${itemCount} products`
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

        </Link>
    )
}