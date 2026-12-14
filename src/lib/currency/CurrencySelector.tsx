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
                className="
                    cursor-pointer rounded-lg
                    border border-zinc-700
                  bg-zinc-900 px-3 py-2
                    text-sm text-zinc-300
                    outline-none transition-colors
                  hover:border-zinc-500
                  focus:border-zinc-400
                "
            >
                {SUPPORTED_CURRENCIES.map((currencyOption) => (
                    <option
                        key={currencyOption}
                        value={currencyOption}
                    >
                        {currencyOption}
                    </option>
                ))}
            </select>
        </label>
    );
}