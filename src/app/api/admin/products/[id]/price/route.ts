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