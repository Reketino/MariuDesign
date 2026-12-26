"use client";

import { useEffect, useRef } from "react";

import { useCart } from "@/lib/cart/CartProvider";

type ClearPurchasedCartItemsProps = {
    productIds: string[];
};

export default function ClearPurchasedCartItems({
    productIds,
}: ClearPurchasedCartItemsProps) {
    const { isHydrated, removeItem } = useCart();
    const hasCleared = useRef(false);

    useEffect(() => {
        if (!isHydrated || hasCleared.current) {
            return;
        }

        productIds.forEach((productId) => {
            removeItem(productId);
        });

        hasCleared.current = true;
    }, [isHydrated, productIds, removeItem]);

    return null;
}