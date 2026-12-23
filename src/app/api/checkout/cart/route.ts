import { NextResponse } from "next/server";

import {
    SUPPORTED_CURRENCIES,
    type Currency,
} from "@/lib/currency/config";

import { getExchangeRates } from "@/lib/currency/exchangeRates";