/**
 * app/api/push/subscribe/route.ts
 * POST – Simpan push subscription dari browser
 * DELETE – Hapus subscription (unsubscribe)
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

export async function POST(req: NextRequest) {
  try {
    const { subscription } = await req.json();

    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return NextResponse.json({ error: "Data subscription tidak valid." }, { status: 400 });
    }

    const supabase = await createClient();
    const { data: userData } = await supabase.auth.getUser();
    const user = userData?.user;

    const isAdmin = user ? isUserAdmin(user) : false;
    const role = isAdmin ? "admin" : "user";

    const admin = getAdmin();

    // Upsert berdasarkan endpoint (satu perangkat = satu row)
    await admin.from("push_subscriptions").upsert(
      {
        user_id: user?.id ?? null,
        role,
        endpoint: subscription.endpoint,
        p256dh: subscription.keys.p256dh,
        auth_key: subscription.keys.auth,
      },
      { onConflict: "endpoint" }
    );

    return NextResponse.json({ success: true, role });
  } catch (err) {
    console.error("push/subscribe error:", err);
    return NextResponse.json({ error: "Gagal menyimpan subscription." }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest) {
  try {
    const { endpoint } = await req.json();
    if (!endpoint) return NextResponse.json({ error: "Missing endpoint" }, { status: 400 });

    const admin = getAdmin();
    await admin.from("push_subscriptions").delete().eq("endpoint", endpoint);

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("push/unsubscribe error:", err);
    return NextResponse.json({ error: "Gagal menghapus subscription." }, { status: 500 });
  }
}
