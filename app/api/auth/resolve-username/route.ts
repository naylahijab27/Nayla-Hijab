import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const username = typeof body.username === "string" ? body.username.trim() : "";

    if (!username || username.includes("@")) {
      return NextResponse.json({ email: username });
    }

    if (!SUPABASE_URL || !SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json({ email: null }, { status: 500 });
    }

    const admin = createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
      auth: { autoRefreshToken: false, persistSession: false },
    });

    const underscoreVersion = username.replace(/\s+/g, "_");
    const spaceVersion = username.replace(/_+/g, " ");

    const { data: profile } = await admin
      .from("profiles")
      .select("email")
      .or(`username.ilike.${username},username.ilike.${underscoreVersion},username.ilike.${spaceVersion}`)
      .maybeSingle();

    if (profile?.email) {
      return NextResponse.json({ email: profile.email });
    }

    return NextResponse.json({ email: null });
  } catch {
    return NextResponse.json({ email: null }, { status: 500 });
  }
}
