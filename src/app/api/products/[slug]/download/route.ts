
import { NextResponse } from "next/server";

import { createClient } from "@/lib/supabase/server";
import { supabaseAdmin } from "@/lib/supabase/admin";

type RouteContext = {
  params: Promise<{
    slug: string;
  }>;
};

const STORAGE_BUCKET = "product_files";
const SIGNED_URL_EXPIRY = 60;

export async function GET(_request: Request, { params }: RouteContext) {
  const { slug } = await params;

  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "You must be logged in to download this product." },
      { status: 401 },
    );
  }

  const { data: product, error: productError } = await supabase
    .from("products")
    .select("id, title, slug, status")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  if (productError || !product) {
    return NextResponse.json(
      { error: "Product not found." },
      { status: 404 },
    );
  }

  const { data: paidOrder, error: orderError } = await supabaseAdmin
    .from("orders")
    .select("id, status, order_items!inner(product_id)")
    .eq("user_id", user.id)
    .eq("status", "paid")
    .eq("order_items.product_id", product.id)
    .limit(1)
    .maybeSingle();

  if (orderError) {
    console.error("Failed to verify product purchase:", orderError);

    return NextResponse.json(
      { error: "Failed to verify product purchase." },
      { status: 500 },
    );
  }

  if (!paidOrder) {
    return NextResponse.json(
      { error: "You have not purchased this product." },
      { status: 403 },
    );
  }

  const { data: productFiles, error: fileError } = await supabaseAdmin
    .from("product_files")
    .select("id, file_name, storage_path, version")
    .eq("product_id", product.id)
    .eq("file_type", "product")
    .order("created_at", { ascending: false });

  if (fileError) {
    console.error("Failed to fetch product files:", fileError);

    return NextResponse.json(
      { error: "Failed to find product files." },
      { status: 500 },
    );
  }

  if (!productFiles?.length) {
    return NextResponse.json(
      { error: "No download file is available for this product." },
      { status: 404 },
    );
  }

  const files = [];

  for (const file of productFiles) {
    const { data, error } = await supabaseAdmin.storage
      .from(STORAGE_BUCKET)
      .createSignedUrl(file.storage_path, SIGNED_URL_EXPIRY);

    if (error || !data?.signedUrl) {
      console.error(
        `Failed to create download link for ${file.file_name}:`,
        error,
      );

      return NextResponse.json(
        { error: "Failed to create download links." },
        { status: 500 },
      );
    }

    files.push({
      id: file.id,
      fileName: file.file_name,
      version: file.version,
      url: data.signedUrl,
    });
  }

  return NextResponse.json({ files });
}
