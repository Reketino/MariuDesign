"use client";

import { useCart } from "../../lib/cart/CartProvider";

type AddToCartButtonProps = {
    productId: string;
    slug: string;
    title: string;
    amountNOK: number;
};