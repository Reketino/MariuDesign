import type { Metadata } from "next";
import { Geist, Geist_Mono, Jim_Nightshade } from "next/font/google";
import { cookies, headers } from "next/headers";

import "./globals.css";

import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";

import CurrencyProvider from "@/lib/currency/CurrencyProvider";
import CartProvider from "@/lib/cart/CartProvider";

import {
  DEFAULT_CURRENCY,
  getCurrencyFromCountry,
  SUPPORTED_CURRENCIES,
  type Currency,
} from "@/lib/currency/config";

import { getExchangeRates } from "@/lib/currency/exchangeRates";

const jimNightshade = Jim_Nightshade({
  subsets: ["latin"],
  weight: "400",
  variable: "--font-ssignature",
});

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Mariudesign",
  description: "Buy 3D printed files from Mariudesign",
};

function isCurrency(value?: string): value is Currency {
  return SUPPORTED_CURRENCIES.includes(value as Currency);
}

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const cookieStore = await cookies();
  const requestHeaders = await headers();

  const savedCurrency = cookieStore.get("currency")?.value;
  const countryCode = requestHeaders.get("x-vercel-ip-country")

  const initialCurrency = isCurrency(savedCurrency)
    ? savedCurrency
    : getCurrencyFromCountry(countryCode) ?? DEFAULT_CURRENCY;

  let exchangeRates: Partial<Record<Currency, number>> = {
    NOK: 1,
  };

  try {
    const rates = await getExchangeRates();

    exchangeRates = {
      NOK: 1,
      ...rates.rates,
    };
  } catch (error) {
    console.error("Failed to load exchange rates:", error);
  }

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${jimNightshade.variable} h-full antialiased`}
    >

      <body className="min-h-full flex flex-col bg-zinc-950 text-zinc-100">
        <CurrencyProvider
          initialCurrency={initialCurrency}
          exchangeRates={exchangeRates}
        >
          <CartProvider>
            <Navbar />

            <main className="flex-1">
              {children}
            </main>

            <Footer />
          </CartProvider>
        </CurrencyProvider>
      </body>
    </html>
  );
}
