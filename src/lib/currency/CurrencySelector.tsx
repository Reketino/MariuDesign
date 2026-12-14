"use client";

import {
    SUPPORTED_CURRENCIES,
    type Currency,
} from "@/lib/currency/config";

import { useCurrency } from "@/lib/currency/CurrencyProvider";

export default function CurrencySelector() {
    const { currency, setCurrency } = useCurrency();

    return (
        <label className="inline-flex items-center gap-2">
            <span className="sr-only">Select currency</span>

            <select 
            value={currency}
            onChange={(event) => 
                setCurrency(event.target.value as Currency)
            }
            aria-label="Select currency"
        </label>
    )
}