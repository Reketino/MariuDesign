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
    imageUrl: string | null;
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

    const cartItem = value as Record<string, unknown>;

    return (
        typeof cartItem.productId === "string" &&
        typeof cartItem.slug === "string" &&
        typeof cartItem.title === "string" &&
        typeof cartItem.priceNOK === "number" &&
        Number.isFinite(cartItem.priceNOK) &&
        cartItem.priceNOK >= 0 &&
        (
            typeof cartItem.imageUrl === "string" ||
            cartItem.imageUrl === null
        )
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

        const validItems = parsed.filter((item) => {
            if (typeof item !== "object" || item === null) {
                return false;
            }

            const cartItem = item as Record<string, unknown>;

            return (
                typeof cartItem.productId === "string" &&
                typeof cartItem.slug === "string" &&
                typeof cartItem.title === "string" &&
                typeof cartItem.priceNOK === "number" &&
                Number.isFinite(cartItem.priceNOK) &&
                cartItem.priceNOK >= 0 &&
                (
                    typeof cartItem.imageUrl === "string" ||
                    cartItem.imageUrl === null ||
                    cartItem.imageUrl === undefined
                )
            );
        })
            .map((item) => {
                const cartItem = item as Record<string, unknown>;

                return {
                    productId: cartItem.productId as string,
                    slug: cartItem.slug as string,
                    title: cartItem.title as string,
                    priceNOK: cartItem.priceNOK as number,
                    imageUrl: typeof cartItem.imageUrl === "string"
                        ? cartItem.imageUrl
                        : null,
                };
            });

        return validItems.filter(
            (item, index, items) =>
                items.findIndex(
                    (candidate) =>
                        candidate.productId === item.productId,
                ) === index,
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

        cartSnapshot = {
            items,
            isHydrated: true,
        };
    } catch (error) {
        console.error("Failed to restore shopping cart:", error);

        cartSnapshot = {
            items: EMPTY_CART,
            isHydrated: true,
        };
    }
}

function saveCart(items: CartItem[]): void {
    try {
        localStorage.setItem(
            CART_STORAGE_KEY,
            JSON.stringify(items),
        );
    } catch (error) {
        console.error("Failed to save shopping cart:", error);
    }

    updateSnapShot(items);
}

function handleStorageChange(event: StorageEvent): void {
    if (
        event.key !== CART_STORAGE_KEY &&
        event.key !== null
    ) {
        return;
    }
    const items = parseCart(event.newValue);

    isInitialized = true;
    updateSnapShot(items);
}

function subscribe(listener: () => void): () => void {
    initializeCart();

    listeners.add(listener);

    if (listeners.size === 1 && typeof window !== "undefined") {
        window.addEventListener("storage", handleStorageChange);
    }

    return () => {
        listeners.delete(listener);

        if (listeners.size === 0 && typeof window !== "undefined") {
            window.removeEventListener("storage", handleStorageChange);
        }
    };
}

function getSnapshot(): CartSnapshot {
    return cartSnapshot;
}

function getServerSnapshot(): CartSnapshot {
    return SERVER_SNAPSHOT;
}

const CartContext = createContext<CartContextType | null>(null);

export default function CartProvider({
    children,
}: CartProviderProps) {
    const snapshot = useSyncExternalStore(
        subscribe,
        getSnapshot,
        getServerSnapshot,
    );

    const { items, isHydrated } = snapshot;

    const addItem = useCallback((item: CartItem) => {
        initializeCart();

        const alreadyExists = cartSnapshot.items.some(
            (currentItem) => currentItem.productId === item.productId,
        );

        if (alreadyExists) {
            return;
        }

        saveCart([...cartSnapshot.items, item]);
    }, []);

    const removeItem = useCallback((productId: string) => {
        initializeCart();

        const updatedItems = cartSnapshot.items.filter(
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
            isHydrated,
            addItem,
            removeItem,
            clearCart,
            hasItem,
        }),
        [
            items,
            itemCount,
            totalNOK,
            isHydrated,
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