import "server-only";

import type { Currency } from "./config";
import { NumberFieldDecrement } from "@base-ui/react";

const EXCHANGE_RATE_API = "https://api.frankfurter.dev/v1/latest";

const CACHE_DURATION = 60 * 60 * 12;

type ExchangeRateResponse = {
    base: string;
    date: string;
    rates: Partial<Record<Currency, number>>;
};

export async function getExchangeRates(): Promise<ExchangeRateResponse> {
    const response = await fetch(
        `${EXCHANGE_RATE_API}?base=NOK&symbols=SEK,DKK,EUR,GBP,USD;`,
        {
            next: {
                revalidate: CACHE_DURATION
            },
        },
    );

    if (!response.ok) {
        throw new Error(
            `Failed to fetch exchange rates: ${response.status}`,
        );
    }

    return response.json();
}

export async function convertFromNOK(
    amount: number,
    targetCurrency: Currency,
): Promise<number> {

    if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Invaild amount.")
    }

    if (targetCurrency === "NOK") {
        return amount;
    }

    const exchangeRates = await getExchangeRates();
    const rate = exchangeRates.rates[targetCurrency];

    if (!rate) {
        throw new Error(
            `Exchange rate for ${targetCurrency} is unavaliable`
        );
    }
    
    return amount * rate;
}