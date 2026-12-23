"use client";

import Image from "next/image";
import Link from "next/link";

import { useCart } from "@/lib/cart/CartProvider";
import FormattedPrice from "@/components/currency/FormattedPrice";

export default function CartPage() {
    const {
        items,
        itemCount,
        totalNOK,
        isHydrated,
        removeItem,
        clearCart,
    } = useCart();
}