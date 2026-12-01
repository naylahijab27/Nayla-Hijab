/**
 * app/api/notifications/route.ts
 * GET  – Ambil notifikasi milik user/admin
 * POST – Buat notifikasi baru (admin only, untuk kirim notif ke user)
 * PATCH – Tandai semua sebagai dibaca
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createClient as createAdminClient } from "@supabase/supabase-js";
import { isUserAdmin } from "@/lib/admin";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

function getAdmin() {
  return createAdminClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

// GET /api/notifications – ambil notifikasi milik sesi aktif
export async function GET(req: NextRequest) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  const { searchParams } = new URL(req.url);
  const isAdminReq = searchParams.get("role") === "admin";

  const admin = getAdmin();

  if (isAdminReq) {
    // Hanya admin yang boleh lihat notif admin
    if (!user || !isUserAdmin(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    const { data } = await admin
      .from("notifications")
      .select("*")
      .eq("role", "admin")
      .order("created_at", { ascending: false })
      .limit(50);
    return NextResponse.json({ notifications: data ?? [] });
  }

  // User biasa
  if (!user) {
    return NextResponse.json({ notifications: [] });
  }

  const { data } = await admin
    .from("notifications")
    .select("*")
    .eq("user_id", user.id)
    .eq("role", "user")
    .order("created_at", { ascending: false })
    .limit(50);

  return NextResponse.json({ notifications: data ?? [] });
}

// PATCH /api/notifications – mark all as read
export async function PATCH(req: NextRequest) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  const body = await req.json().catch(() => ({}));
  const isAdminReq = body.role === "admin";
  const admin = getAdmin();

  if (isAdminReq) {
    if (!user || !isUserAdmin(user)) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
    await admin
      .from("notifications")
      .update({ is_read: true })
      .eq("role", "admin")
      .eq("is_read", false);
    return NextResponse.json({ success: true });
  }

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  await admin
    .from("notifications")
    .update({ is_read: true })
    .eq("user_id", user.id)
    .eq("is_read", false);

  return NextResponse.json({ success: true });
}
