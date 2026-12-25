import { NextResponse } from "next/server";

import {
    SUPPORTED_CURRENCIES,
    type Currency,
} from "@/lib/currency/config";

import { getExchangeRates } from "@/lib/currency/exchangeRates";
import { stripe } from "@/lib/stripe/server";
import { createClient } from "@/lib/supabase/server";
import { error } from "console";

type CheckoutRequest = {
    productIds: string[];
    currency: Currency;
};

type CheckoutProduct = {
    id: string;
    title: string;
    slug: string;
    status: string;
    product_prices: {
        currency: string;
        amount: number;
        created_at: string;
    }[] | null;
};

function isCurrency(value: unknown): value is Currency {
    return (
        typeof value === "string" &&
        SUPPORTED_CURRENCIES.includes(value as Currency)
    );
}

function isCheckoutRequest(value: unknown): value is CheckoutRequest {
    if (typeof value !== "object" || value === null) {
        return false;
    }

    const body = value as Record<string, unknown>;

    return (
        Array.isArray(body.productIds) &&
        body.productIds.length > 0 &&
        body.productIds.length <= 50 &&
        body.productIds.every(
            (id) => typeof id === "string" && id.trim().length > 0,
        ) &&
        isCurrency(body.currency)
    );
}

export async function POST(request: Request) {
    let body: unknown;

    try {
        body = await request.json();
    } catch {
        return NextResponse.json(
            { error: "Invalid checkout request." },
            { status: 400 },
        );
    }

    if (!isCheckoutRequest(body)) {
        return NextResponse.json(
            { error: "Invalid products or currency." },
            { status: 400 },
        );
    }

    const { productIds, currency } = body;

    if (new Set(productIds).size !== productIds.length) {
        return NextResponse.json(
            { error: "Duplicate products are not allowed" },
            { status: 400 },
        );
    }

    const supabase = await createClient();

    const { data: { user} } = await supabase.auth.getUser();

    if (!user) {
        return NextResponse.json(
            { error: "You must be logged in to purchase products." },
            { status: 401 },
        );
    }

    const { data, error: productError } = await supabase
        .from("products")
        .select(`
            id,
            title,
            slug,
            status,
            product_prices (
                currency,
                amount,
                created_at
            )
        `)
        .order("created_at", {
            referencedTable: "product_prices",
            ascending: false,
        })
        .in("id", productIds)
        .eq("status", "published");
    
    if (productError) {
        console.error("Failed to fetch checkout products:", productError);

        return NextResponse.json(
            { error: "Failed to retrieve products." },
            { status: 500 },
        );
    }

    if (!data || data.length !== productIds.length) {
        return NextResponse.json(
            { error: "One or more products are unavailable." },
            { status: 400 },
        );
    }

    const products = data as CheckoutProduct[];

    const pricedProducts = products.map((product) => {
        const price = product.product_prices?.find(
            (item) => item.currency.toUpperCase() === "NOK",
        );

        return {
            ...product,
            originalAmountNOK: price ? Number(price.amount) : NaN,
        };
    });

    if (pricedProducts.some (
        (product) =>
            !Number.isFinite(product.originalAmountNOK) ||
            product.originalAmountNOK <= 0,
    )
) {
    return NextResponse.json(
        { error: "One or more products have an invalid price." },
        { status: 400 },
    );
}

let exchangeRate = 1
let exchangeRateDate: string | null = null;

if (currency !== "NOK") {
    try {
        const exchangeRates = await getExchangeRates();
        const rate = exchangeRates.rates[currency];

        if ( typeof rate !== "number" || 
            !Number.isFinite(rate) ||
            rate <= 0
        ) {
            throw new Error(`Invalid exchange rate for ${currency}.`);
        }

        exchangeRate = rate;
        exchangeRateDate = exchangeRates.date;
    } catch (error) {
        console.error("Failed to get exchange rate:", error);

        return NextResponse.json(
            { error: "Exchange rate is currently unavailable. Please try again." },
            { status: 503 },
        );
    }
}

const lineItems = pricedProducts.map((product) => {
    const unitAmount = Math.round(
        product.originalAmountNOK * exchangeRate * 100,
    );

    return {
        product,
        unitAmount,
    };
});

if ( lineItems.some(
    ({ unitAmount }) => 
        !Number.isSafeInteger(unitAmount) || unitAmount <= 0,
)
) {
    return NextResponse.json(
        { error: "Invalid converted product price." },
        { status: 400 },
    );
}

const totalAmountInCents = lineItems.reduce(
    (total, item) => total + item.unitAmount,
    0,
);

if (!Number.isSafeInteger(totalAmountInCents)) {
    return NextResponse.json(
        { error: "Invalid checkout total." },
        { status: 400 },
    );
}

const totalAmount = totalAmountInCents / 100;

const originalTotalNOK = pricedProducts.reduce(
    (total, product) => total + product.originalAmountNOK,
    0,
);

const { data: order, error: orderError } = await supabase
        .from("orders")
        .insert({
            user_id: user.id,
            status: "pending",
            currency,
            total_amount: totalAmount,
            original_total_nok: originalTotalNOK,
            exchange_rate: exchangeRate,
            exchange_rate_date: exchangeRateDate,
        })
        .select("id")
        .single();

        if (orderError || !order) {
            console.error("Failed to create cart order:", orderError);
        

        return NextResponse.json(
            { error: "Failed to create order" },
            { status: 500 },
        
        );
    }

    const orderItems = lineItems.map(({ product, unitAmount}) => ({
        order_id: order.id,
        product_id: product.id,
        price: unitAmount /100,
        currency,
        original_price_nok: product.originalAmountNOK,
    }));

    const { error: orderItemsError } = await supabase
        .from("order_itemds")
        .insert(orderItems);

    if (orderItemsError) {
        console.error("Failed to create cart order items:", orderItemsError);

        await supabase
            .from("order_items")
            .delete()
            .eq("order_id", order.id);

        await supabase
            .from("orders")
            .delete()
            .eq("id", order.id);
        
        return NextResponse.json(
            { error: "Failed to create order items." },
            { status: 500 },
        );
    }

    try {
        const siteUrl = (
            process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"
        ).replace(/\/$/, "");

        const session = await stripe.checkout.sessions.create({
            mode: "payment",

            line_items: lineItems.map(({ product, unitAmount }) => ({
                price_data: {
                    currency: currency.toLowerCase(),
                    product_data: {
                        name: product.title,
                    },
                    unit_amount: unitAmount,
                },
                quantity: 1,
            })),

            metadata: {
                order_id: order.id,
                user_id: user.id,
                cart_item_count: String(lineItems.length),
            },

            success_url: `${siteUrl}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,

            cancel_url: `${siteUrl}/cart`,
        });

        const { error: updateError } = await supabase
            .from("orders")
            .update({
                stripe_checkout_session_id: session.id,
            })
            .eq("id", order.id);
        
        if (updateError) {
            console.error("Failed to save Stripe session:", updateError);

            try {
                await stripe.checkout.sessions.expire(session.id);
            } catch (expireError) {
            console.error("Failed to expire Stripe session:", expireError)
        }

        throw new Error("Failed to save checkout session.");
        }

        return NextResponse.json({
            url: session.url,
        });
    } catch (error) {
        console.error("Failed to create cart checkout:", error);

        await supabase
            .from("order_items")
            .delete()
            .eq("order_id", order.id);

        await supabase
            .from("orders")
            .delete()
            .eq("id", order.id);

        return NextResponse.json(
            { error: "Failed to create checkout session." },
            { status: 500 },
        );
    }
}