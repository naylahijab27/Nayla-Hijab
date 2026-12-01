/**
 * app/api/admin/courier-ratings/route.ts
 * GET – Daftar semua rating kurir dengan statistik (admin only)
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
      return NextResponse.json({ success: false, message: "DB unavailable" }, { status: 503 });
    }

    const { searchParams } = new URL(req.url);
    const ratingFilter = searchParams.get("rating");
    const dateFrom = searchParams.get("from");
    const dateTo = searchParams.get("to");
    const search = searchParams.get("search");

    let query = db
      .from("courier_ratings")
      .select(`
        *,
        order:order_id(
          order_number,
          buyer_name,
          order_items(item_name, quantity, variant_name)
        )
      `)
      .order("created_at", { ascending: false });

    if (ratingFilter && ratingFilter !== "all") {
      query = query.eq("rating", Number(ratingFilter));
    }
    if (dateFrom) {
      query = query.gte("created_at", dateFrom);
    }
    if (dateTo) {
      query = query.lte("created_at", dateTo + "T23:59:59");
    }

    const { data: ratings, error } = await query;

    if (error) {
      return NextResponse.json({ success: false, message: error.message }, { status: 500 });
    }

    let filtered = ratings ?? [];

    // Filter pencarian di sisi server
    if (search) {
      const q = search.toLowerCase();
      filtered = filtered.filter((r: any) => {
        const name = (r.order?.buyer_name || "").toLowerCase();
        const num = (r.order?.order_number || "").toLowerCase();
        return name.includes(q) || num.includes(q);
      });
    }

    // Statistik
    const total = filtered.length;
    const avg =
      total > 0
        ? filtered.reduce((sum: number, r: any) => sum + r.rating, 0) / total
        : 0;
    const stats = [1, 2, 3, 4, 5].reduce(
      (acc, star) => {
        acc[star] = filtered.filter((r: any) => r.rating === star).length;
        return acc;
      },
      {} as Record<number, number>
    );

    return NextResponse.json({
      success: true,
      ratings: filtered,
      stats: {
        total,
        average: Math.round(avg * 10) / 10,
        breakdown: stats,
      },
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
