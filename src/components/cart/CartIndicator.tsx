"use client";

import Link from "next/link";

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
    )
}