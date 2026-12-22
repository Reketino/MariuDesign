"use client";

import Link from "next/link";

import { useCart } from "@/lib/cart/CartProvider";

export default function CartIndicator() {
    const { itemCount, isHydrated } = useCart();
}