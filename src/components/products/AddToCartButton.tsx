"use client";

import { useCart } from "../../lib/cart/CartProvider";

type AddToCartButtonProps = {
    productId: string;
    slug: string;
    title: string;
    amountNOK: number;
};

export default function AddToCartButton({
    productId,
    slug,
    title,
    amountNOK,
}: AddToCartButtonProps) {
    const {
        addItem,
        hasItem,
        isHydrated,
    } = useCart();

    const alreadyInCart = isHydrated && hasItem(productId);

    function handleAddToCart(): void {
        addItem({
            productId,
            slug,
            title,
            priceNOK: amountNOK,
        });
    }

    const buttonLabel = !isHydrated
    ? "Loading cart..."
    : alreadyInCart
    ? "Added to cart"
    : "Add to cart";
}