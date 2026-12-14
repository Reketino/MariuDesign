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

import type { Currency } from "@/lib/currency/config";

type CurrencyContextType = {
    currency: Currency
    setCurrency: (currency: Currency) => void;
    formatPrice: (amountNOK: number) => string;
};

type CurrencyProviderProps = {
    children: ReactNode;
    initialCurrency: Currency;
    exchangeRates: Partial<Record<Currency, number>>;
};

const CurrencyContext = createContext<CurrencyContextType | null>(null);

export default function CurrencyProvider({
    children,
    initialCurrency,
    exchangeRates,
}: CurrencyProviderProps) {
    const [currency, setCurrencyState] = useState(initialCurrency);

    useEffect(() => {
        document.cookie = `currency=${currency}; path=/; max-age=31536000; samesite=lax`;
    }, [currency]);

    const setCurrency = useCallback((newCurrency: Currency) => {
        setCurrencyState(newCurrency);
    }, []);

    const formatPrice = useCallback(
        (amountNOK: number) => {
            const rate = currency === "NOK" ? 1 : exchangeRates[currency];

            if (!rate) {
                return new Intl.NumberFormat("nb-NO", {
                    style: "currency",
                    currency: "NOK",
                }).format(amountNOK);
            }

            return new Intl.NumberFormat("nb-NO", {
                style: "currency",
                currency,
            }).format(amountNOK * rate);
        },
        [currency, exchangeRates],
    );

    const value = useMemo(
        () => ({
            currency,
            setCurrency,
            formatPrice,
        }),
        [currency, exchangeRates, formatPrice],
    );

    return (
        <CurrencyContext.Provider value={value}>
            {children}
        </CurrencyContext.Provider>
    );
}

export function useCurrency() {
    const context = useContext(CurrencyContext);

    if (!context) {
        throw new Error(
            "useCurrency must be used within a CurrencyProvider.",
        );
    }

    return context;
}