import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { error } from "console";

type RouteContext = {
    params: Promise<{
        id: string;
    }>;
};

type PriceRequest = {
    amount: unknown;
}

const MAX_PRICE = 99_999_999.99;

export async function POST(
    request: Request,
    { params }: RouteContext,
) {
    try {
        const { id: productId } = await params;

        if (
            !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
                productId,
            )
        ) {
            return NextResponse.json(
                { error: "Inavlid product ID." },
                { status: 400 },
            );
        }

        const supabase = await createClient();

        const {
            data: { user },
            error: authError,
        } = await supabase.auth.getUser();

        if (authError || !user) {
            return NextResponse.json(
                { error: "Unauthorized" },
                { status: 401 },
            );
        }

        const { data: profile, error: profileError } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", user.id)
            .maybeSingle();

        if (profileError || profile?.role !== "admin") {
            return NextResponse.json(
                { error: "Forbidden" },
                { status: 403 },
            );
        }

        let body: PriceRequest;

        try {
            body = await request.json();
        } catch {
            return NextResponse.json(
                { error: "Invalid JSON body." },
                { status: 400 },
            );
        }

        if (
            typeof body.amount !== "string" &&
            typeof body.amount !== "number"
        ) {
            return NextResponse.json(
                { error: "A valid price is required." },
                { status: 400 },
            );
        }

        const amount = Number(body.amount);

        if (
            !Number.isFinite(amount) ||
            amount <= 0 ||
            amount > MAX_PRICE ||
            !/^\d+(\.\d{1,2})?$/.test(String(body.amount).trim())
        ) {
            return NextResponse.json(
                {
                    error: "Price must be greater than zero and have no more than two decimals.",
                },
                { status: 400 },
            );
        }

        const normalizedAmount = amount.toFixed(2);

        const { data: product, error: productError } = await supabaseAdmin
            .from("products")
            .select("id")
            .eq("id", productId)
            .maybeSingle();

            if (productError || !product) {
                return NextResponse.json(
                    { error: "Product not found."},
                    { status: 404 },
                );
            }

        const { data: currentPrice, error: priceError } = await supabaseAdmin
            .from("product_prices")
            .select("id, amount")
            .eq("product_id", productId)
            .eq("currency", "NOK")
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle();

        if (priceError) {
            console.error("Failed to fetch current price:", priceError);

            return NextResponse.json(
                { error: "Could not fetch current price." },
                { status: 500 },
            );
        }

        if (
            currentPrice &&
            Number(currentPrice.amount) === amount
        ) {
            return NextResponse.json({
                success: true,
                unchanged: true,
                amount,
                currency: "NOK",
            });
        }

        const { data: newPrice, error: insertError } = await supabaseAdmin
            .from("product_prices")
            .insert({
                product_id: productId,
                currency: "NOK",
                amount: normalizedAmount,
                })
            .select("id, amount, currency, created_at")
            .single();

        if (insertError || !newPrice) {
            console.error("Failed to save product price:", insertError);

            return NextResponse.json(
                { error: "Could not save product price." },
                { status: 500 },
            );
        }

        return NextResponse.json({
            success: true,
            price: newPrice,
        });
    } catch(error) {
        console.error("Unexpected price API error:", error);

        return NextResponse.json(
            { error: "An unexpected error occurred." },
            { status: 500 },
        );
    }
}