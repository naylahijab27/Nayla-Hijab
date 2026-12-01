/**
 * app/api/auth/me/route.ts
 * GET – Cek status autentikasi user saat ini (user biasa atau admin)
 * Dibaca client-side untuk komponen yang tidak bisa pakai cookies() server.
 */

import { NextResponse } from "next/server";
import { getAdminContext } from "@/lib/adminServer";
import { createClient } from "@/lib/supabase/server";

export async function GET() {
  try {
    const { isAdmin, label } = await getAdminContext();

    if (isAdmin) {
      return NextResponse.json({
        isAuth: true,
        isAdmin: true,
        role: "admin",
        label,
      });
    }

    const supabase = await createClient();
    const { data } = await supabase.auth.getUser();
    const user = data?.user;

    if (user) {
      let address = typeof user.user_metadata?.address === "string" ? user.user_metadata.address : "";
      let fullName = typeof user.user_metadata?.full_name === "string" ? user.user_metadata.full_name : "";
      let phone = typeof user.user_metadata?.phone === "string" ? user.user_metadata.phone : "";
      try {
        const { data: profile } = await supabase
          .from("profiles")
          .select("full_name, phone, address")
          .eq("id", user.id)
          .maybeSingle();
        if (profile?.full_name) fullName = profile.full_name;
        if (profile?.phone) phone = profile.phone;
        if (profile?.address) address = profile.address;
      } catch {
        // fallback ke user_metadata
      }

      return NextResponse.json({
        isAuth: true,
        isAdmin: false,
        role: "user",
        label: user.user_metadata?.username || user.email || "user",
        userId: user.id,
        fullName,
        phone,
        address,
        homeLat: typeof user.user_metadata?.home_lat === "number" ? user.user_metadata.home_lat : null,
        homeLng: typeof user.user_metadata?.home_lng === "number" ? user.user_metadata.home_lng : null,
      });
    }

    return NextResponse.json({ isAuth: false, isAdmin: false, role: null });
  } catch {
    return NextResponse.json({ isAuth: false, isAdmin: false, role: null });
  }
}
