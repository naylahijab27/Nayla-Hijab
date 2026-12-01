/**
 * app/api/courier/location/route.ts
 * GET  – Ambil status & koordinat kurir terkini
 * POST – Update lokasi live kurir (khusus admin)
 *
 * Menyimpan ke Supabase (bukan file JSON) agar bekerja di Cloudflare Workers.
 * Fallback ke in-memory jika Supabase belum dikonfigurasi.
 */

import { NextRequest, NextResponse } from "next/server";
import { getAdminContext, getServiceClient } from "@/lib/adminServer";

export interface CourierLocationState {
  isDelivering: boolean;
  courierName: string;
  courierPhone: string;
  destinationAddress?: string;
  notes?: string;
  lat: number | null;
  lng: number | null;
  accuracy?: number | null;
  speed?: number | null;
  lastUpdated: string;
}

const DEFAULT_STATE: CourierLocationState = {
  isDelivering: false,
  courierName: "Kurir Nayla Hijab",
  courierPhone: "082321863369",
  destinationAddress: "",
  notes: "",
  lat: null,
  lng: null,
  accuracy: null,
  speed: null,
  lastUpdated: new Date().toISOString(),
};

// In-memory fallback (hilang saat serverless cold-start, tapi cukup untuk dev)
let memoryState: CourierLocationState = { ...DEFAULT_STATE };

// ── Baca dari Supabase admin_settings kolom courier_location ─────────────────
async function readCourierState(): Promise<CourierLocationState> {
  try {
    const db = getServiceClient();
    if (!db) return memoryState;

    const { data, error } = await db
      .from("admin_settings")
      .select("courier_location")
      .eq("id", 1)
      .single();

    if (error || !data?.courier_location) return memoryState;

    const parsed =
      typeof data.courier_location === "string"
        ? JSON.parse(data.courier_location)
        : data.courier_location;

    return { ...DEFAULT_STATE, ...parsed };
  } catch {
    return memoryState;
  }
}

// ── Simpan ke Supabase admin_settings kolom courier_location ─────────────────
async function saveCourierState(state: CourierLocationState): Promise<void> {
  memoryState = state; // selalu update memory sebagai cache cepat

  try {
    const db = getServiceClient();
    if (!db) return;

    await db
      .from("admin_settings")
      .update({ courier_location: state })
      .eq("id", 1);
  } catch (err) {
    console.error("saveCourierState error:", err);
  }
}

// GET: siapapun yang sudah login bisa membaca lokasi kurir
export async function GET() {
  try {
    const state = await readCourierState();
    return NextResponse.json({ success: true, data: state });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Gagal memuat status kurir" },
      { status: 500 }
    );
  }
}

// POST: hanya admin yang boleh update lokasi
export async function POST(req: NextRequest) {
  try {
    const { isAdmin } = await getAdminContext();
    if (!isAdmin) {
      return NextResponse.json(
        { success: false, message: "Hanya admin yang dapat memperbarui lokasi." },
        { status: 403 }
      );
    }

    const body = await req.json();
    const current = await readCourierState();

    const updated: CourierLocationState = {
      ...current,
      ...body,
      lastUpdated: new Date().toISOString(),
    };

    await saveCourierState(updated);

    return NextResponse.json({ success: true, data: updated });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, message: err?.message || "Gagal menyimpan lokasi kurir" },
      { status: 500 }
    );
  }
}
