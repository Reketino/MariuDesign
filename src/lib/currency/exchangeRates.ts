
import "server-only";

import type { Currency } from "./config";

const EXCHANGE_RATE_API = "https://api.frankfurter.dev/v1/latest";

const CACHE_DURATION = 60 * 60 * 12;

type ExchangeRateResponse = {
    base: string;
    date: string;
    rates: Partial<Record<Currency, number>>;
};

export async function getExchangeRates(): Promise<ExchangeRateResponse> {
    const response = await fetch(
        `${EXCHANGE_RATE_API}?base=NOK&symbols=SEK,DKK,EUR,GBP,USD`,
        {
            next: {
                revalidate: CACHE_DURATION,
            },
        },
    );

    if (!response.ok) {
        throw new Error(
            `Failed to fetch exchange rates: ${response.status}`,
        );
    }

    const data: unknown = await response.json();

    if (
        typeof data !== "object" ||
        data === null ||
        !("date" in data) ||
        typeof data.date !== "string" ||
        !("rates" in data) ||
        typeof data.rates !== "object" ||
        data.rates === null
    ) {
        console.error("Invalid Frankfurter API response:", data);
        throw new Error("Invalid exchange rate response.");
    }

    const exchangeRates = data as ExchangeRateResponse;

    console.log("Frankfurter exchange rates:", {
        base: exchangeRates.base,
        date: exchangeRates.date,
        rates: exchangeRates.rates,
    });

    return exchangeRates;
}

export async function convertFromNOK(
    amount: number,
    targetCurrency: Currency,
): Promise<number> {
    if (!Number.isFinite(amount) || amount < 0) {
        throw new Error("Invalid amount.");
    }

    if (targetCurrency === "NOK") {
        return amount;
    }

    const exchangeRates = await getExchangeRates();
    const rate = exchangeRates.rates[targetCurrency];

    if (!rate || !Number.isFinite(rate)) {
        throw new Error(
            `Exchange rate for ${targetCurrency} is unavailable.`,
        );
    }

    return amount * rate;
}
