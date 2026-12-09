export const SUPPORTED_CURRENCIES = [
    "NOK",
    "SEK",
    "DKK",
    "EUR",
    "GBP",
    "USD",
] as const;

export type Currency = (typeof SUPPORTED_CURRENCIES)[number];

export const DEFAULT_CURRENCY: Currency = "NOK";

export const COUNTRY_CURRENCIES: Record<string, Currency> = {
    NO: "NOK",
    SE: "SEK",
    GB: "GBP",
    US: "USD",

    
}
