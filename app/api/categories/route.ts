import { NextRequest, NextResponse } from "next/server";
import { getAdminContext, getServiceClient } from "@/lib/adminServer";

// ─── GET /api/categories ─────────────────────────────────────────────────────
export async function GET() {
  try {
    const db = getServiceClient();
    if (!db) {
      return NextResponse.json({ success: true, categories: [] });
    }

    const { data, error } = await db
      .from("categories")
      .select("*")
      .order("created_at", { ascending: true });

    if (error) {
      return NextResponse.json({ success: true, categories: [] });
    }

    return NextResponse.json({ success: true, categories: data ?? [] });
  } catch {
    return NextResponse.json({ success: true, categories: [] });
  }
}

// ─── POST /api/categories ────────────────────────────────────────────────────
export async function POST(req: NextRequest) {
  try {
    const { isAdmin } = await getAdminContext();

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak. Hanya Admin yang bisa mengelola kategori." },
        { status: 403 }
      );
    }

    const db = getServiceClient();
    const body = await req.json();
    const { name, description } = body;

    if (!name || typeof name !== "string" || !name.trim()) {
      return NextResponse.json(
        { success: false, message: "Nama kategori wajib diisi." },
        { status: 400 }
      );
    }

    const slug = name
      .trim()
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .replace(/[\s_-]+/g, "-")
      .replace(/^-+|-+$/g, "");

    if (db) {
      const { data, error } = await db
        .from("categories")
        .insert({
          name: name.trim(),
          slug: slug || `category-${Date.now()}`,
          description: description?.trim() || "",
        })
        .select()
        .single();

      if (error) {
        return NextResponse.json({
          success: true,
          category: {
            id: `cat-${Date.now()}`,
            name: name.trim(),
            slug,
            description: description?.trim() || "",
            created_at: new Date().toISOString(),
          },
          local: true,
        });
      }

      return NextResponse.json({ success: true, category: data });
    }

    return NextResponse.json({
      success: true,
      category: {
        id: `cat-${Date.now()}`,
        name: name.trim(),
        slug,
        description: description?.trim() || "",
        created_at: new Date().toISOString(),
      },
      local: true,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Server error" },
      { status: 500 }
    );
  }
}

// ─── DELETE /api/categories ──────────────────────────────────────────────────
export async function DELETE(req: NextRequest) {
  try {
    const { isAdmin } = await getAdminContext();

    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Akses ditolak." },
        { status: 403 }
      );
    }

    const db = getServiceClient();

    if (!db) {
      return NextResponse.json(
        { success: false, message: "Koneksi database tidak tersedia." },
        { status: 503 }
      );
    }

    const body = await req.json();
    const { id, slug } = body;

    if (!id && !slug) {
      return NextResponse.json(
        { success: false, message: "id atau slug kategori wajib disertakan." },
        { status: 400 }
      );
    }

    if (slug === "all") {
      return NextResponse.json(
        { success: false, message: "Kategori 'Semua Koleksi' tidak dapat dihapus." },
        { status: 400 }
      );
    }

    let deleteError: any = null;

    if (id) {
      const { error } = await db.from("categories").delete().eq("id", id);
      deleteError = error;
    } else {
      const { error } = await db.from("categories").delete().eq("slug", slug);
      deleteError = error;
    }

    if (deleteError) {
      // Kode 42501 = permission denied — migration grant belum dijalankan
      const isPermission =
        deleteError.code === "42501" ||
        deleteError.message?.includes("permission denied");

      return NextResponse.json(
        {
          success: false,
          message: isPermission
            ? "Izin hapus kategori belum dikonfigurasi. Jalankan migration fix_all_permissions.sql di Supabase Dashboard."
            : deleteError.message || "Gagal menghapus kategori.",
        },
        { status: isPermission ? 403 : 500 }
      );
    }

    return NextResponse.json({ success: true });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Server error" },
      { status: 500 }
    );
  }
}
