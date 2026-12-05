import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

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
        )
    }
}