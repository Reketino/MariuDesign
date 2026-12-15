"use client";

import { useCurrency } from "@/lib/currency/CurrencyProvider";

type FormattedPriceProps = {
    amountNOK: number;
};

export default function FormattedPrice({
    amountNOK,
}: FormattedPriceProps) {
    const { formatPrice } = useCurrency();

    return <>{formatPrice(amountNOK)}</>;
}