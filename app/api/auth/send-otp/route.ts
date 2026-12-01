import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import nodemailer from "nodemailer";
import { generateNaylaEmailHtml, NAYLA_LOGO_PATH } from "@/lib/emailTemplate";

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const SUPABASE_SERVICE_ROLE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY!;

const GMAIL_USER = (process.env.GMAIL_USER || "ootdcurated2@gmail.com").trim();
const GMAIL_APP_PASSWORD = (process.env.GMAIL_APP_PASSWORD || "").trim();

function getSupabaseAdmin() {
  return createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY, {
    auth: { autoRefreshToken: false, persistSession: false },
  });
}

export async function POST(req: NextRequest) {
  try {
    const gmailUser = GMAIL_USER;
    const gmailPassword = GMAIL_APP_PASSWORD;
    const body = await req.json();
    const { email, password, username, displayName, avatarUrl } = body;

    const cleanEmail = email?.trim()?.toLowerCase();
    const cleanUsername = username?.trim();

    if (!cleanEmail || !cleanEmail.includes("@")) {
      return NextResponse.json(
        { success: false, message: "Alamat email wajib diisi dengan benar." },
        { status: 400 }
      );
    }

    if (!password || password.length < 8) {
      return NextResponse.json(
        { success: false, message: "Kata sandi minimal 8 karakter." },
        { status: 400 }
      );
    }

    const adminClient = getSupabaseAdmin();

    // 1. Generate link & OTP token via Supabase Admin (tanpa trigger error kuota Supabase email)
    const { data: linkData, error: linkError } = await adminClient.auth.admin.generateLink({
      type: "signup",
      email: cleanEmail,
      password,
      options: {
        data: {
          username: cleanUsername,
          display_name: displayName || username,
          avatar_url: avatarUrl || "",
        },
      },
    });

    if (linkError) {
      if (linkError.message?.includes("already registered") || linkError.message?.includes("User already exists")) {
        return NextResponse.json(
          { success: false, message: "Email atau akun ini sudah terdaftar. Silakan langsung masuk." },
          { status: 400 }
        );
      }
      return NextResponse.json(
        { success: false, message: linkError.message || "Gagal memproses pendaftaran." },
        { status: 400 }
      );
    }

    // Supabase menaruh kode di top-level (`email_otp`); `properties` kosong pada
    // beberapa versi, jadi kedua posisi dibaca agar tidak gagal senyap.
    const link = linkData as
      | (NonNullable<typeof linkData> & { email_otp?: string })
      | null;
    const otp = link?.email_otp ?? link?.properties?.email_otp;
    if (!otp) {
      return NextResponse.json(
        { success: false, message: "Gagal membuat kode OTP verifikasi." },
        { status: 500 }
      );
    }

    // 2. Kirim email via Gmail SMTP jika gmailPassword telah dikonfigurasi
    if (gmailPassword) {
      try {
        const transporter = nodemailer.createTransport({
          service: "gmail",
          auth: {
            user: gmailUser,
            pass: gmailPassword,
          },
        });

        const htmlContent = generateNaylaEmailHtml({
          title: "Verifikasi Pendaftaran Akun",
          subtitle: "Koleksi Hijab Cantik • Tampil Anggun",
          recipientGreeting: `Halo ${displayName || username || "Pelanggan"},`,
          messageContent:
            "Terima kasih telah mendaftar di Nayla Hijab. Masukkan kode verifikasi (OTP) berikut untuk menyelesaikan pembuatan akun Anda:",
          otpCode: otp,
          footerNote:
            "Kode ini hanya berlaku selama 10 menit. Jangan bagikan kode ini kepada siapa pun.",
        });

        await transporter.sendMail({
          from: `"Nayla Hijab" <${gmailUser}>`,
          to: cleanEmail,
          subject: `${otp} adalah Kode Verifikasi Nayla Hijab Anda`,
          html: htmlContent,
          attachments: [
            {
              filename: "logo-icon.png",
              path: NAYLA_LOGO_PATH,
              cid: "naylalogo",
            },
          ],
        });

        return NextResponse.json({
          success: true,
          message: `Kode OTP berhasil dikirim ke ${cleanEmail}`,
        });
      } catch (mailError: unknown) {
        console.error("Gagal mengirim email via Gmail SMTP:", mailError);
        // Jika gagal mengirim via SMTP, kembalikan OTP dalam mode dev/fallback
        return NextResponse.json({
          success: true,
          devOtp: otp,
          message: `Kode OTP Anda: ${otp} (Pengiriman Gmail memerlukan App Password di .env.local)`,
        });
      }
    }

    // Fallback jika belum pasang GMAIL_APP_PASSWORD di .env.local:
    // Beritahukan kode langsung ke user agar pendaftaran TIDAK pernah macet!
    return NextResponse.json({
      success: true,
      devOtp: otp,
      message: `Kode verifikasi OTP Anda adalah ${otp}.`,
    });
  } catch (err: unknown) {
    console.error("POST /api/auth/send-otp error:", err);
    return NextResponse.json(
      {
        success: false,
        message: err instanceof Error ? err.message : "Terjadi kesalahan pada server.",
      },
      { status: 500 }
    );
  }
}
