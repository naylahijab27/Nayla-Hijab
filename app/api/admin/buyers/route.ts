/**
 * app/api/admin/buyers/route.ts
 * GET – Daftar user/pembeli beserta alamat mereka (admin only)
 * Dipakai di panel kurir /lacak agar admin bisa pilih tujuan pengiriman.
 */

import { NextRequest, NextResponse } from "next/server";
import { getAdminContext, getServiceClient } from "@/lib/adminServer";

export async function GET(req: NextRequest) {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 403 });
    }

    const db = getServiceClient();
    if (!db) {
      return NextResponse.json({ success: false, buyers: [] });
    }

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("q") || "";

    let query = db
      .from("profiles")
      .select("id, username, email, full_name, phone, address")
      .not("address", "is", null)
      .neq("address", "")
      .order("username", { ascending: true })
      .limit(50);

    if (search) {
      query = query.or(
        `username.ilike.%${search}%,full_name.ilike.%${search}%,phone.ilike.%${search}%,address.ilike.%${search}%`
      );
    }

    const { data, error } = await query;

    if (error) {
      console.error("GET /api/admin/buyers error:", error.message);
      return NextResponse.json({ success: false, buyers: [] });
    }

    return NextResponse.json({ success: true, buyers: data ?? [] });
  } catch (err: any) {
    return NextResponse.json({ success: false, buyers: [], message: err?.message });
  }
}
