import { cookies } from "next/headers";
import { createClient } from "@/lib/supabase/server";
import { createClient as createServiceClient } from "@supabase/supabase-js";
import { isUserAdmin } from "@/lib/admin";

export const ADMIN_SESSION_COOKIE = "admin_session";
export const ADMIN_SESSION_VALUE = "adminootd_authenticated";

export interface AdminContext {
  isAdmin: boolean;
  /** ID user Supabase bila admin login lewat akun Supabase (bukan cookie panel). */
  userId: string | null;
  /** Identitas admin untuk dicatat pada kolom reviewed_by. */
  label: string;
}

/**
 * Memvalidasi hak akses admin pada route handler.
 * Dua jalur yang diterima: cookie sesi panel admin, atau akun Supabase
 * yang terdeteksi sebagai admin melalui lib/admin.isUserAdmin.
 */
export async function getAdminContext(): Promise<AdminContext> {
  const cookieStore = await cookies();
  const hasAdminCookie =
    cookieStore.get(ADMIN_SESSION_COOKIE)?.value === ADMIN_SESSION_VALUE;

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const claims = data?.claims as
    | {
        sub?: string;
        email?: string;
        user_metadata?: Record<string, unknown>;
        app_metadata?: Record<string, unknown>;
      }
    | undefined;

  let cookieEmail = "";
  if (hasAdminCookie) {
    try {
      const cachedProfile = JSON.parse(cookieStore.get("admin_profile")?.value || "{}");
      if (typeof cachedProfile.email === "string") cookieEmail = cachedProfile.email;
    } catch {
      // Cookie cache is optional; the database remains the source of truth.
    }
  }

  const email = claims?.email || cookieEmail;
  const username = claims?.user_metadata?.username || claims?.user_metadata?.name;

  return {
    isAdmin: hasAdminCookie || isUserAdmin(claims),
    userId: claims?.sub || null,
    label: String(username || email || "admin"),
  };
}

/**
 * Server-only service role client for admin operations (bypasses RLS).
 * Callers must first validate access with getAdminContext(). A public key is
 * never a valid fallback for tables reserved for the service role.
 */
export function getServiceClient() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!url || !key) return null;
  return createServiceClient(url, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export type AdminProfile = {
  username: string;
  email: string;
  avatar_url: string;
};

/** Profil panel admin dari database; tidak pernah memakai kredensial default lama. */
export async function getAdminProfile(): Promise<AdminProfile> {
  const db = getServiceClient();
  if (db) {
    try {
      const { data, error } = await db
        .from("admin_settings")
        .select("username, email, avatar_url")
        .eq("id", 1)
        .single();

      if (!error && data) {
        return {
          username: data.username || "adminootd",
          email: data.email || "adminootd@gmail.com",
          avatar_url: data.avatar_url || "",
        };
      }
    } catch {
      // Fallback ke cookie jika koneksi DB gagal
    }
  }

  try {
    const cookieStore = await cookies();
    const cached = JSON.parse(cookieStore.get("admin_profile")?.value || "{}");
    if (cached?.username || cached?.email) {
      return {
        username: cached.username || "adminootd",
        email: cached.email || "adminootd@gmail.com",
        avatar_url: cached.avatar_url || "",
      };
    }
  } catch {
    // Abaikan error parsing cookie
  }

  return {
    username: "adminootd",
    email: "adminootd@gmail.com",
    avatar_url: "",
  };
}
