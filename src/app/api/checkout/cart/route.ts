import { NextResponse } from "next/server";

import {
    SUPPORTED_CURRENCIES,
    type Currency,
} from "@/lib/currency/config";

import { getExchangeRates } from "@/lib/currency/exchangeRates";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";

type CheckoutRequest = {
    productsIds: string[];
    currency: Currency;
};

type CheckoutProduct = {
    id: string;
    title: string;
    slug: string;
    status: string;
    product_pricces: {
        currency: string;
        amount: number;
        createad_at: string;
    }[] | null;
};