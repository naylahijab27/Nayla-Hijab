/**
 * app/api/push/send/route.ts
 * POST – Kirim push notification manual dari admin
 * Body: { userId?: string, role: 'user'|'admin', title, body, url? }
 */

import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { isUserAdmin } from "@/lib/admin";
import { createNotification } from "@/lib/notifications";

export async function POST(req: NextRequest) {
  const supabase = await createClient();
  const { data: userData } = await supabase.auth.getUser();
  const user = userData?.user;

  if (!user || !isUserAdmin(user)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const body = await req.json().catch(() => ({}));
  const { userId, role, title, body: notifBody, url } = body;

  if (!title || !notifBody) {
    return NextResponse.json({ error: "title dan body wajib diisi." }, { status: 400 });
  }

  const notif = await createNotification({
    userId: userId ?? null,
    role: role ?? "user",
    type: "info",
    title,
    body: notifBody,
    url,
  });

  return NextResponse.json({ success: true, notificationId: notif?.id });
}
