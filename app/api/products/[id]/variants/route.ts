/**
 * app/api/products/[id]/variants/route.ts
 * GET  – Ambil variasi warna produk (item_id = outfit_items.id)
 * POST – Tambah varian baru (admin only)
 */

import { NextRequest, NextResponse } from "next/server";
import { getAdminContext, getServiceClient } from "@/lib/adminServer";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const db = getServiceClient();
    if (!db) {
      return NextResponse.json({ success: false, message: "DB unavailable" }, { status: 503 });
    }

    const { data: variants, error } = await db
      .from("product_variants")
      .select("*")
      .eq("item_id", id)
      .order("name");

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, variants: variants ?? [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message }, { status: 500 });
  }
}

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { id } = await params;
    const body = await req.json();
    const { name, color_hex, stock } = body;

    if (!name) {
      return NextResponse.json({ success: false, message: "Nama varian wajib diisi." }, { status: 400 });
    }

    const db = getServiceClient();
    if (!db) {
      return NextResponse.json({ success: false, message: "DB unavailable" }, { status: 503 });
    }

    const { data: variant, error } = await db
      .from("product_variants")
      .insert({
        item_id: id,
        name: String(name).slice(0, 100),
        color_hex: String(color_hex || "").slice(0, 10),
        stock: Math.max(0, Number(stock || 0)),
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true, variant });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message }, { status: 500 });
  }
}

export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const { searchParams } = new URL(req.url);
    const variantId = searchParams.get("variantId");
    if (!variantId) {
      return NextResponse.json({ success: false, message: "variantId diperlukan." }, { status: 400 });
    }

    const db = getServiceClient();
    if (!db) {
      return NextResponse.json({ success: false, message: "DB unavailable" }, { status: 503 });
    }

    await db.from("product_variants").delete().eq("id", variantId);
    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json({ success: false, message: err?.message }, { status: 500 });
  }
}
