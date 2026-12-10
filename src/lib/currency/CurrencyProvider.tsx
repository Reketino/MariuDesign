"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";

import type { Currency } from "@/lib/currency/config";

type CurrencyContext = {
    currency: Currency
    setCurrency: (currency: Currency) => void;
    formatPrice: (amountNOK: number) => string;
};

type CurrencyProviderProps = {
    children: ReactNode;
    initialCurrency: Currency;
    exchangeRates: Partial<Record<Currency, number>>;
};