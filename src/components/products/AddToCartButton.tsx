"use client";

import { useCart } from "../../lib/cart/CartProvider";

type AddToCartButtonProps = {
    productId: string;
    slug: string;
    title: string;
    amountNOK: number;
    imageUrl: string | null;
};

export default function AddToCartButton({
    productId,
    slug,
    title,
    amountNOK,
    imageUrl,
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
            imageUrl,
        });
    }

    const buttonLabel = !isHydrated
        ? "Loading cart..."
        : alreadyInCart
            ? "Added to cart"
            : "Add to cart";

    return (
        <button
            type="button"
            onClick={handleAddToCart}
            disabled={!isHydrated || alreadyInCart}
            aria-live="polite"
            className="
                w-full rounded-lg px-6 py-3
                font-medium transition-colors
              bg-black text-white
                hover:bg-neutral-800
                disabled:cursor-not-allowed
                disabled:opacity-60
            "
        >
            {buttonLabel}
        </button>
    );
}