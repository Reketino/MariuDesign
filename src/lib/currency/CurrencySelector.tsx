"use client";

import {
    SUPPORTED_CURRENCIES,
    type Currency,
} from "@/lib/currency/config";

import { useCurrency } from "@/lib/currency/CurrencyProvider";

export default function CurrencySelector() {
    const { currency, setCurrency } = useCurrency();
}