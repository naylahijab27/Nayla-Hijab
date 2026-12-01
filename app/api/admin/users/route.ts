import { NextRequest, NextResponse } from "next/server";
import { getAdminContext, getServiceClient } from "@/lib/adminServer";
import { isUserAdmin } from "@/lib/admin";

/**
 * Kelola User (CRUD akun) — khusus admin.
 *
 * PENTING (pelajaran dari insiden lalu):
 * - listUsers() TIDAK mendukung filter email dari API; pencarian selalu
 *   difilter di sisi kode, bukan lewat parameter API.
 * - DELETE hanya menerima SATU id eksplisit. Tidak ada jalur hapus massal.
 * - Akun admin yang ditentukan lewat metadata/email dan akun yang sedang
 *   dipakai tidak boleh dihapus.
 */

function adminOnly() {
  return NextResponse.json(
    { success: false, message: "Akses ditolak. Hanya admin yang boleh mengelola user." },
    { status: 403 }
  );
}

function notConfigured() {
  return NextResponse.json(
    { success: false, message: "Supabase belum dikonfigurasi." },
    { status: 500 }
  );
}

interface AdminUserRow {
  id: string;
  email: string;
  username: string;
  display_name: string;
  created_at: string | null;
  last_sign_in_at: string | null;
  email_confirmed_at: string | null;
}

/** Gabungkan metadata auth + baris profiles untuk daftar user. */
async function buildUserRows(admin: NonNullable<ReturnType<typeof getServiceClient>>): Promise<AdminUserRow[]> {
  const { data: list, error } = await admin.auth.admin.listUsers({ page: 1, perPage: 1000 });
  if (error) throw new Error(error.message);

  const users = list?.users ?? [];

  const { data: profiles, error: profileError } = await admin
    .from("profiles")
    .select("id, username, email");
  if (profileError) throw new Error(profileError.message);

  const profileById = new Map(
    (profiles ?? []).map((p: { id: string; username: string; email: string }) => [p.id, p])
  );

  return users.map((u) => {
    const meta = (u.user_metadata ?? {}) as Record<string, unknown>;
    const prof = profileById.get(u.id);
    return {
      id: u.id,
      email: u.email ?? "",
      username: String(prof?.username || meta.username || ""),
      display_name: String(meta.display_name || prof?.username || ""),
      created_at: u.created_at ?? null,
      last_sign_in_at: u.last_sign_in_at ?? null,
      email_confirmed_at: u.email_confirmed_at ?? null,
    };
  });
}

// ─── GET /api/admin/users — daftar seluruh user ─────────────────────────────
export async function GET() {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) return adminOnly();

    const db = getServiceClient();
    if (!db) return notConfigured();

    const users = await buildUserRows(db);
    return NextResponse.json({ success: true, users });
  } catch (err: unknown) {
    console.error("GET /api/admin/users error:", getErrorMessage(err, "Unknown error"));
    return NextResponse.json(
      { success: false, users: [], message: getErrorMessage(err, "Gagal memuat daftar user.") },
      { status: 500 }
    );
  }
}

function getErrorMessage(error: unknown, fallback: string): string {
  return error instanceof Error && error.message ? error.message : fallback;
}

function isValidPassword(p: string): boolean {
  return (
    p.length >= 8 &&
    /[A-Z]/.test(p) &&
    /[a-z]/.test(p) &&
    /[0-9]/.test(p) &&
    /[@$!%*?&]/.test(p)
  );
}

// ─── POST /api/admin/users — buat user baru ─────────────────────────────────
export async function POST(request: NextRequest) {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) return adminOnly();

    const db = getServiceClient();
    if (!db) return notConfigured();

    const body = await request.json().catch(() => null);
    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const password = typeof body?.password === "string" ? body.password : "";
    const username = typeof body?.username === "string" ? body.username.trim() : "";

    if (!email || !email.includes("@") || !email.includes(".")) {
      return NextResponse.json({ success: false, message: "Alamat email tidak valid." }, { status: 400 });
    }
    if (username.length < 3 || username.length > 30) {
      return NextResponse.json({ success: false, message: "Username harus 3–30 karakter." }, { status: 400 });
    }
    if (!isValidPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Kata sandi harus minimal 8 karakter dan mengandung huruf besar (A-Z), huruf kecil (a-z), angka (0-9), serta simbol (@$!%*?&).",
        },
        { status: 400 }
      );
    }

    // Username tidak boleh dipakai (filter dilakukan di kode, bukan API param)
    const { data: existingProfile, error: profileCheckError } = await db
      .from("profiles")
      .select("id")
      .ilike("username", username)
      .maybeSingle();
    if (profileCheckError) {
      return NextResponse.json({ success: false, message: "Gagal memeriksa username." }, { status: 500 });
    }
    if (existingProfile) {
      return NextResponse.json({ success: false, message: `Username "${username}" sudah digunakan.` }, { status: 400 });
    }

    const users = await buildUserRows(db);
    if (users.some((u) => u.email.toLowerCase() === email)) {
      return NextResponse.json({ success: false, message: `Email "${email}" sudah terdaftar.` }, { status: 400 });
    }

    const { data: created, error: createError } = await db.auth.admin.createUser({
      email,
      password,
      email_confirm: true,
      user_metadata: { username, display_name: username },
    });
    if (createError) {
      return NextResponse.json({ success: false, message: createError.message }, { status: 400 });
    }

    const createdUserId = created?.user?.id;
    if (!createdUserId) {
      return NextResponse.json({ success: false, message: "Akun dibuat tanpa ID pengguna." }, { status: 500 });
    }

    const { error: profileError } = await db
      .from("profiles")
      .upsert({ id: createdUserId, username, email }, { onConflict: "id" });
    if (profileError) {
      console.error("Admin create user profile error:", profileError);
      const { error: rollbackError } = await db.auth.admin.deleteUser(createdUserId);
      if (rollbackError) console.error("Admin create user rollback error:", rollbackError);

      return NextResponse.json(
        {
          success: false,
          message: rollbackError
            ? "Profil gagal disimpan dan akun memerlukan pembersihan administrator."
            : "Profil gagal disimpan. Pembuatan user dibatalkan.",
        },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, message: `User "${username}" berhasil dibuat.`, user: created?.user });
  } catch (err: unknown) {
    console.error("POST /api/admin/users error:", getErrorMessage(err, "Unknown error"));
    return NextResponse.json(
      { success: false, message: getErrorMessage(err, "Gagal membuat user.") },
      { status: 500 }
    );
  }
}

// ─── PUT /api/admin/users — update email/username/kata sandi ────────────────
export async function PUT(request: NextRequest) {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) return adminOnly();

    const db = getServiceClient();
    if (!db) return notConfigured();

    const body = await request.json().catch(() => null);
    const id = typeof body?.id === "string" ? body.id : "";
    if (!id) {
      return NextResponse.json({ success: false, message: "id user wajib disertakan." }, { status: 400 });
    }

    const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";
    const username = typeof body?.username === "string" ? body.username.trim() : "";
    const password = typeof body?.password === "string" ? body.password : "";

    if (email && (!email.includes("@") || !email.includes("."))) {
      return NextResponse.json({ success: false, message: "Alamat email tidak valid." }, { status: 400 });
    }
    if (username && (username.length < 3 || username.length > 30)) {
      return NextResponse.json({ success: false, message: "Username harus 3–30 karakter." }, { status: 400 });
    }
    if (password && !isValidPassword(password)) {
      return NextResponse.json(
        {
          success: false,
          message:
            "Kata sandi harus minimal 8 karakter dan mengandung huruf besar (A-Z), huruf kecil (a-z), angka (0-9), serta simbol (@$!%*?&).",
        },
        { status: 400 }
      );
    }

    if (username) {
      const { data: taken, error: profileCheckError } = await db
        .from("profiles")
        .select("id")
        .ilike("username", username)
        .neq("id", id)
        .maybeSingle();
      if (profileCheckError) {
        return NextResponse.json({ success: false, message: "Gagal memeriksa username." }, { status: 500 });
      }
      if (taken) {
        return NextResponse.json({ success: false, message: `Username "${username}" sudah digunakan.` }, { status: 400 });
      }
    }

    const { data: target, error: targetError } = await db.auth.admin.getUserById(id);
    if (targetError || !target?.user) {
      return NextResponse.json({ success: false, message: "User tidak ditemukan." }, { status: 404 });
    }

    const updates: {
      email?: string;
      password?: string;
      user_metadata?: Record<string, unknown>;
    } = {};
    if (email) updates.email = email;
    if (password) updates.password = password;
    if (username) {
      updates.user_metadata = {
        ...(target.user.user_metadata ?? {}),
        username,
        display_name: username,
      };
    }
    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ success: false, message: "Tidak ada perubahan untuk disimpan." }, { status: 400 });
    }

    const { error: updateError } = await db.auth.admin.updateUserById(id, updates);
    if (updateError) {
      return NextResponse.json({ success: false, message: updateError.message }, { status: 400 });
    }

    if (username || email) {
      const { error: profileError } = await db
        .from("profiles")
        .update({ ...(username ? { username } : {}), ...(email ? { email } : {}) })
        .eq("id", id);
      if (profileError) {
        console.error("Admin update user profile error:", profileError);
        return NextResponse.json(
          { success: false, message: "Akun auth diperbarui, tetapi profil gagal disimpan. Silakan coba lagi." },
          { status: 500 },
        );
      }
    }

    return NextResponse.json({ success: true, message: "User berhasil diperbarui." });
  } catch (err: unknown) {
    console.error("PUT /api/admin/users error:", getErrorMessage(err, "Unknown error"));
    return NextResponse.json(
      { success: false, message: getErrorMessage(err, "Gagal memperbarui user.") },
      { status: 500 }
    );
  }
}

// ─── DELETE /api/admin/users — hapus SATU user berdasarkan id ───────────────
export async function DELETE(request: NextRequest) {
  try {
    const { isAdmin, userId, label } = await getAdminContext();
    if (!isAdmin) return adminOnly();

    const db = getServiceClient();
    if (!db) return notConfigured();

    const body = await request.json().catch(() => null);
    const id = typeof body?.id === "string" ? body.id.trim() : "";

    // Keamanan: id wajib ada & bukan array — tidak ada hapus massal.
    if (!id) {
      return NextResponse.json({ success: false, message: "id user wajib disertakan (hapus satu per satu)." }, { status: 400 });
    }

    if (id === userId) {
      return NextResponse.json({ success: false, message: "Tidak bisa menghapus akun admin yang sedang digunakan." }, { status: 400 });
    }

    const target = await db.auth.admin.getUserById(id);
    if (target.error || !target.data?.user) {
      return NextResponse.json({ success: false, message: "User tidak ditemukan." }, { status: 404 });
    }

    const { data: adminSettings, error: settingsError } = await db
      .from("admin_settings")
      .select("email")
      .eq("id", 1)
      .maybeSingle();
    if (settingsError) throw new Error(settingsError.message);

    const targetEmail = target.data.user.email?.toLowerCase() || "";
    if (
      isUserAdmin(target.data.user) ||
      targetEmail === adminSettings?.email?.toLowerCase() ||
      (targetEmail === label.toLowerCase() && label.includes("@"))
    ) {
      return NextResponse.json({ success: false, message: "Akun admin tidak boleh dihapus dari halaman ini." }, { status: 400 });
    }

    const { error: delError } = await db.auth.admin.deleteUser(id);
    if (delError) {
      return NextResponse.json({ success: false, message: delError.message }, { status: 500 });
    }

    // Bersihkan baris profiles user tersebut (bukan cascade massal).
    const { error: profileDeleteError } = await db.from("profiles").delete().eq("id", id);
    if (profileDeleteError) {
      console.error("Admin delete user profile error:", profileDeleteError);
      return NextResponse.json(
        { success: false, message: "Akun auth dihapus, tetapi baris profil gagal dibersihkan." },
        { status: 500 },
      );
    }

    return NextResponse.json({ success: true, message: `User ${target.data.user.email} berhasil dihapus.` });
  } catch (err: unknown) {
    console.error("DELETE /api/admin/users error:", getErrorMessage(err, "Unknown error"));
    return NextResponse.json(
      { success: false, message: getErrorMessage(err, "Gagal menghapus user.") },
      { status: 500 }
    );
  }
}
