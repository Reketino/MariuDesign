
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

export async function POST() {
    if (process.env.NODE_ENV === "production") {
        return NextResponse.json(
            { error: "Not found" },
            { status: 400 },
        );
    }

    const testUserId = process.env.MARIUDESIGN_TEST_USER_ID;
    const stripeSecretKey = process.env.STRIPE_SECRET_KEY;
}