"use client";

import {
    createContext,
    useCallback,
    useContext,
    useMemo,
    useSyncExternalStore,
    type ReactNode,
} from "react";

export type CartItem = {
    productId: string;
    slug: string;
    title: string;
    priceNOK: number;
};

type CartSnapshot = {
    items: CartItem[];
    isHydrated: boolean;
}

type CartContextType = {
    items: CartItem[];
    itemCount: number;
    totalNOK: number;
    isHydrated: boolean;
    addItem: (item: CartItem) => void;
    removeItem: (productId: string) => void;
    clearCart: () => void;
    hasItem: (productId: string) => boolean;
};

type CartProviderProps = {
    children: ReactNode;
};

const CART_STORAGE_KEY = "mariudesign-cart";

const EMPTY_CART: CartItem[] = [];

const SERVER_SNAPSHOT: CartSnapshot = {
    items: EMPTY_CART,
    isHydrated: false,
};

let cartSnapshot: CartSnapshot = SERVER_SNAPSHOT;
let isInitialized = false;

const listeners = new Set<() => void>();


function isCartItem(value: unknown): value is CartItem {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const item = value as Record<string, unknown>;

    return (
        typeof item.productId === "string" &&
        typeof item.slug === "string" &&
        typeof item.title === "string" &&
        typeof item.priceNOK === "number" &&
        Number.isFinite(item.priceNOK) &&
        item.priceNOK >= 0
    );
}

function parseCart(value: string | null): CartItem[] {
    if (!value) {
        return EMPTY_CART;
    }

    try {
        const parsed: unknown = JSON.parse(value);

        if (!Array.isArray(parsed)) {
            return EMPTY_CART;
        }

        const validItems = parsed.filter(isCartItem);

        return validItems.filter(
            (item, index, items) =>
                items.findIndex(
                    (candidate) => candidate.productId === item.productId,
                ) === index
        );
    } catch (error) {
        console.error("Failed to parse shopping cart:", error);
        return EMPTY_CART;
    }
}

function notifyListeners(): void {
    listeners.forEach((listener) => listener());
}

function updateSnapShot(items: CartItem[]): void {
    cartSnapshot = {
        items,
        isHydrated: true,
    }

    notifyListeners();
}

function initializeCart(): void {
    if (isInitialized || typeof window === "undefined") {
        return;
    }

    isInitialized = true;

    try {
        const storedCart = localStorage.getItem(CART_STORAGE_KEY);
        const items = parseCart(storedCart);

        if (!storedCart) {
            return;
        }

        const parsedCart: unknown = JSON.parse(storedCart);

        if (!Array.isArray(parsedCart)) {
            return;
        }

        const validateItems = parsedCart.filter(isCartItem);

        cartItems = validateItems.filter(
            (item, index, array) =>
                array.findIndex(
                    (candidate) =>
                        candidate.productId === item.productId,
                ) === index,
        );
    } catch (error) {
        console.error("Failed to restore shopping cart:", error);
        cartItems = EMPTY_CART;
    }
}

function saveCart(items: CartItem[]): void {
    cartItems = items;

    try {
        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(cartItems),
        );
    } catch (error) {
        console.error("Failed to save shopping cart:", error);
    }

    notifyListeners();
}

function subscribe(listener: () => void): () => void {
    listeners.add(listener);

    function handleStorageChange(event: StorageEvent) {
        if (
            event.key !== CART_STORAGE_KEY &&
            event.key !== null
        ) {
            return;
        }

        isInitialized = false;
        initializeCart();
        notifyListeners();
    }

    window.addEventListener("storage", handleStorageChange);

    return () => {
        listeners.delete(listener)
        window.removeEventListener("storage", handleStorageChange);
    };
}

function getSnapShot(): CartItem[] {
    initializeCart();
    return cartItems;
}

function getServerSnapshot(): CartItem[] {
    return EMPTY_CART;
}

const CartContext = createContext<CartContextType | null>(null);

export default function CartProvider({
    children,
}: CartProviderProps) {
    const items = useSyncExternalStore(
        subscribe,
        getSnapShot,
        getServerSnapshot
    );

    const addItem = useCallback((item: CartItem) => {
        initializeCart();

        const alreadyExists = cartItems.some(
            (currentItem) => currentItem.productId === item.productId,
        );

        if (alreadyExists) {
            return;
        }

        saveCart([...cartItems, item]);
    }, []);

    const removeItem = useCallback((productId: string) => {
        initializeCart();

        const updatedItems = cartItems.filter(
            (item) => item.productId !== productId,
        );

        saveCart(updatedItems);
    }, []);

    const clearCart = useCallback(() => {
        initializeCart();
        saveCart([]);
    }, []);

    const hasItem = useCallback(
        (productId: string) =>
            items.some((item) => item.productId === productId),
        [items],
    );

    const itemCount = items.length;

    const totalNOK = useMemo(
        () => items.reduce(
            (total, item) => total + item.priceNOK,
            0,
        ),
        [items],
    );

    const value = useMemo(
        () => ({
            items,
            itemCount,
            totalNOK,
            isHydrated: true,
            addItem,
            removeItem,
            clearCart,
            hasItem,
        }),
        [
            items,
            itemCount,
            totalNOK,
            addItem,
            removeItem,
            clearCart,
            hasItem,
        ],
    );

    return (
        <CartContext.Provider value={value}>
            {children}
        </CartContext.Provider>
    );
}

export function useCart() {
    const context = useContext(CartContext);

    if (!context) {
        throw new Error("useCart must be used within a CartProvider.");
    }

    return context;
}