import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

// Rate limiting sederhana di level runtime/Edge
const ipRequestCounts = new Map<string, { count: number; resetTime: number }>();

// Pola berbahaya: SQL Injection, Directory Traversal, XSS script injection
const DANGEROUS_PATTERNS = [
  /(\b(SELECT|INSERT|UPDATE|DELETE|DROP|UNION|ALTER|EXEC|WAITFOR|TRUNCATE)\b)/i,
  /(<script\b[^>]*>([\s\S]*?)<\/script>)/i,
  /(\.\.\/|\.\.\\)/, // Path traversal
  /(javascript:\s*)/i,
];

function isSuspiciousString(input: string): boolean {
  if (!input || typeof input !== "string") return false;
  // Jangan cek karakter normal JSON
  if (input.length > 5000) return true; // Payload bomb
  return DANGEROUS_PATTERNS.some((pattern) => pattern.test(input));
}

export function middleware(request: NextRequest) {
  const { pathname, search } = request.nextUrl;
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "anonymous";

  // 1. Periksa Query String dari serangan SQL Injection / XSS
  if (search && isSuspiciousString(decodeURIComponent(search))) {
    return new NextResponse(
      JSON.stringify({ error: "Permintaan diblokir karena terdeteksi pola berbahaya." }),
      { status: 403, headers: { "Content-Type": "application/json" } }
    );
  }

  // 2. Proteksi Halaman Admin & API Admin dari akses tanpa izin
  if (pathname.startsWith("/admin") && !pathname.startsWith("/admin/login")) {
    const hasAdminSession = request.cookies.get("admin_session")?.value === "adminootd_authenticated";
    const hasAuthToken = request.cookies.get("sb-access-token") || request.cookies.get("supabase-auth-token");

    // Jika masuk ke folder /admin tapi tidak punya cookie admin atau auth
    if (!hasAdminSession && !hasAuthToken) {
      // Izinkan akses login admin
      const loginUrl = new URL("/auth/login", request.url);
      loginUrl.searchParams.set("next", pathname);
      return NextResponse.redirect(loginUrl);
    }
  }

  // 3. Rate Limiter Khusus Endpoint API Sensitif (auth & admin)
  if (pathname.startsWith("/api/auth") || pathname.startsWith("/api/admin")) {
    const now = Date.now();
    const windowMs = 60 * 1000; // Jendela 1 menit
    const maxRequests = 45; // Maksimal 45 request per menit per IP untuk API sensitif

    const record = ipRequestCounts.get(ip);
    if (!record || now > record.resetTime) {
      ipRequestCounts.set(ip, { count: 1, resetTime: now + windowMs });
    } else {
      record.count += 1;
      if (record.count > maxRequests) {
        return new NextResponse(
          JSON.stringify({
            error: "Terlalu banyak permintaan. Demi keamanan sistem, silakan coba lagi dalam 1 menit.",
          }),
          {
            status: 429,
            headers: {
              "Content-Type": "application/json",
              "Retry-After": "60",
            },
          }
        );
      }
    }
  }

  const response = NextResponse.next();

  // Tambahan Security Headers di response level
  response.headers.set("X-Permitted-Cross-Domain-Policies", "none");
  response.headers.set("X-Download-Options", "noopen");

  return response;
}

export const config = {
  matcher: [
    /*
     * Terapkan ke semua rute request kecuali static assets, _next, favicon
     */
    "/((?!_next/static|_next/image|favicon.ico|manifest.json|.*\\.(?:png|jpg|jpeg|gif|webp|svg|ico)$).*)",
  ],
};
