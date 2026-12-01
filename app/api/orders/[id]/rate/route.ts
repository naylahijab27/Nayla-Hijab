/**
 * app/api/orders/[id]/rate/route.ts
 * POST – User kirim rating kurir setelah pesanan sampai
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { getServiceClient } from "@/lib/adminServer";
import { createNotification } from "@/lib/notifications";

export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;

    if (!user) {
      return NextResponse.json({ success: false, message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { rating, review } = body;

    if (!rating || rating < 1 || rating > 5) {
      return NextResponse.json(
        { success: false, message: "Rating harus antara 1–5 bintang." },
        { status: 400 }
      );
    }

    const db = getServiceClient();
    if (!db) {
      return NextResponse.json({ success: false, message: "DB unavailable" }, { status: 503 });
    }

    // Pastikan order milik user & statusnya 'delivered'
    const { data: order, error: orderError } = await db
      .from("orders")
      .select("id, status, courier_name, order_number, user_id")
      .eq("id", id)
      .eq("user_id", user.id)
      .single();

    if (orderError || !order) {
      return NextResponse.json(
        { success: false, message: "Pesanan tidak ditemukan." },
        { status: 404 }
      );
    }

    if (order.status !== "delivered") {
      return NextResponse.json(
        { success: false, message: "Rating hanya bisa diberikan setelah pesanan sampai." },
        { status: 400 }
      );
    }

    // Cek apakah sudah pernah memberi rating (unik per order)
    const { data: existing } = await db
      .from("courier_ratings")
      .select("id")
      .eq("order_id", id)
      .maybeSingle();

    if (existing) {
      return NextResponse.json(
        { success: false, message: "Anda sudah memberikan rating untuk pesanan ini." },
        { status: 400 }
      );
    }

    // Insert rating
    await db.from("courier_ratings").insert({
      order_id: id,
      user_id: user.id,
      rating: Number(rating),
      review: String(review || "").slice(0, 500),
      courier_name: order.courier_name || "Kurir Nayla Hijab",
    });

    // Update status order jadi 'completed'
    await db.from("orders").update({ status: "completed" }).eq("id", id);

    // Catat riwayat status
    await db.from("order_status_histories").insert({
      order_id: id,
      status: "completed",
      note: `Rating ${rating} bintang diterima dari pembeli.`,
      changed_by: "system",
    });

    // Notifikasi user: rating berhasil
    await createNotification({
      userId: user.id,
      role: "user",
      type: "order_completed" as any,
      title: "⭐ Rating Berhasil Dikirim!",
      body: `Terima kasih sudah memberi rating ${rating} bintang untuk pesanan #${order.order_number}. Pesanan kamu dinyatakan selesai!`,
      orderId: id,
    } as any);

    // Notifikasi admin: ada rating baru
    await createNotification({
      role: "admin",
      type: "courier_rated" as any,
      title: "⭐ Rating Kurir Baru",
      body: `Pesanan #${order.order_number} mendapat rating ${rating} bintang.`,
      orderId: id,
    } as any);

    return NextResponse.json({ success: true });
  } catch (err: any) {
    console.error("POST /api/orders/[id]/rate error:", err);
    return NextResponse.json(
      { success: false, message: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
