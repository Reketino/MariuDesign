"use client";

import { useEffect, useRef } from "react";

import { useCart } from "@/lib/cart/CartProvider";

type ClearPurchasedCartItemsProps = {
    productIds: string[];
};