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

    AT: "EUR",
    BE: "EUR",
    BG: "EUR",
    CY: "EUR",
    CZ: "EUR",
    DE: "EUR",
    EE: "EUR",
    ES: "EUR",
    FI: "EUR",
    FR: "EUR",
    GR: "EUR",
    HR: "EUR",
    HU: "EUR",
    IE: "EUR",
    IT: "EUR",
    LT: "EUR",
    LU: "EUR",
    LV: "EUR",
    MT: "EUR",
    NL: "EUR",
    PL: "EUR",
    PT: "EUR",
    RO: "EUR",
    SI: "EUR",
    SK: "EUR",
};

export function getCurrencyFromCountry(
    countryCode?: string | null,
): Currency {
    
    if (!countryCode) {
        return DEFAULT_CURRENCY;
    }

    return COUNTRY_CURRENCIES[countryCode.toUpperCase()] ?? DEFAULT_CURRENCY
}
