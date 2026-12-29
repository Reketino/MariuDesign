
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";
import { error } from "console";

export async function POST() {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
            { error: "Not found" },
            { status: 400 },
        );
    }

    const testUserId = process.env.MARIUDESIGN_TEST_USER_ID;
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;

    if (!testUserId || !stripeSecretKey) {
        return NextResponse.json(
            { error: "Test configuration is missing." },
            { status: 500 },
        );
    }

    if (!stripeSecretKey.startsWith("sk_test_")) {
        return NextResponse.json(
            { error: "Stripe test mode is required" },
            { status: 403 },
        );
    }

    const supabase = await createClient();

    const {
        data: { user },
        error: authError,
    } = await supabase.auth.getUser();

    if (!authError || !user || user.id !== testUserId) {
        return NextResponse.json(
            { error: "Unauthorized" },
            { status: 403 },
        );
    }

    const { data: orders, error: ordersError } = await supabaseAdmin
        .from ("orders")
        .select("id")
        .eq("user_id", testUserId);

    if (ordersError) {
        console.error("Failed to fetch test orders:", ordersError);

        return NextResponse.json(
            { error: "Could not fetch test orders." },
            { status: 500 },
        );
    }

    if (!orders || orders.length === 0) {
        return NextResponse.json({
            success: true,
            deleteOrders: 0,
            deleteOrderItems: 0,
            message: "No test orders found.",
        });
    }

    const orderIds = orders.map((order) => order.id);

    const { data: deleteItems, error: itemsError } = await supabaseAdmin
        .from("order_items")
        .delete()
        .in("order_id", orderIds)
        .select("id");

    if (itemsError) {
        console.error("Failed to delete test order items:", itemsError);

        return NextResponse.json(
            { error: "Could not delete test order items." },
            { status: 500 },
        );
    }

    const { data: deleteOrders, error: deleteOrdersError } =
        await supabaseAdmin
            .from("orders")
            .delete()
            .eq("user_id", testUserId)
            .in("id", orderIds)
            .select("id");
    
    if (deleteOrdersError) {
        console.error("Failed to delete test orders:", deleteOrdersError)

        return NextResponse.json(
            { error: "Could not delete test orders." },
            { status: 500 },
        );
    }

    return NextResponse.json({
        success: true,
        deleteOrders: deleteOrders?.length ?? 0,
        deleteOrderItems: deleteItems?.length ?? 0,
        message: "Test orders successfully reset.",
    });
}