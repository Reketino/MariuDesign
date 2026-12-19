"use client";

import {
    createContext,
    useCallback,
    useContext,
    useEffect,
    useMemo,
    useState,
    type ReactNode,
} from "react";

export type CartItem = {
    productId: string;
    slug: string;
    title: string;
    priceNOK: number;
};