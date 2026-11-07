import { createClient } from "@/lib/supabase/server";
import { isUserAdmin } from "@/lib/admin";
import { redirect } from "next/navigation";
import { cookies } from "next/headers";
import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";
import AdminAuthGuard from "@/components/AdminAuthGuard";
import { getAdminProfile } from "@/lib/adminServer";
import AdminSidebar from "@/components/AdminSidebar";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const cookieStore = await cookies();
  const hasAdminCookie = cookieStore.get("admin_session")?.value === "adminootd_authenticated";

  const supabase = await createClient();
  const { data } = await supabase.auth.getClaims();
  const user = data?.claims;

  // Allow if: admin cookie set OR Supabase user is admin
  const isAdminUser = isUserAdmin(user);

  if (!hasAdminCookie && !isAdminUser) {
    if (!user) {
      redirect("/auth/login?next=/admin");
    }
    // User is logged in but not admin
    return (
      <div className="container max-w-lg py-16 px-4">
        <div className="rounded-[2rem] border border-destructive/30 bg-destructive/5 p-8 text-center space-y-4 shadow-cartoon-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-destructive/10 text-destructive">
            <ShieldAlert className="h-7 w-7" />
          </div>
          <h1 className="text-2xl font-black tracking-tighter font-nunito text-foreground">Akses Ditolak (403)</h1>
          <p className="text-sm text-muted-foreground leading-relaxed">
            Akun Anda (<span className="font-semibold text-foreground">{user?.email || "Pengguna"}</span>) tidak memiliki izin Administrator.
          </p>
          <Link
            href="/"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-border bg-white/80 backdrop-blur-md px-4 py-2.5 text-sm font-black text-foreground shadow-cartoon-sm hover:scale-105 hover:shadow-cartoon transition-all"
          >
            <ArrowLeft className="h-4 w-4" /> Kembali ke Beranda
          </Link>
        </div>
      </div>
    );
  }

  const adminProfile = await getAdminProfile();
  const adminEmail =
    user?.email || adminProfile.email || (hasAdminCookie ? "adminootd@gmail.com" : "Admin");
  const adminDisplayName =
    adminProfile.username ||
    (user as { user_metadata?: { username?: string; name?: string } })?.user_metadata?.username ||
    (user as { user_metadata?: { name?: string } })?.user_metadata?.name ||
    adminEmail.split("@")[0];
  let adminAvatar =
    adminProfile.avatar_url ||
    (user as { user_metadata?: { avatar_url?: string } })?.user_metadata?.avatar_url ||
    "";

  if (!adminAvatar && user?.sub) {
    const { data: profileRow } = await supabase
      .from("profiles")
      .select("avatar_url")
      .eq("id", user.sub)
      .maybeSingle();
    if (profileRow?.avatar_url) adminAvatar = profileRow.avatar_url;
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Client-side fallback auth guard */}
      <AdminAuthGuard />

      <AdminSidebar
        adminDisplayName={adminDisplayName}
        adminEmail={adminEmail}
      >
        {children}
      </AdminSidebar>
    </div>
  );
}
