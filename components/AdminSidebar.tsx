"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  LayoutGrid,
  BarChart3,
  Star,
  PlusCircle,
  Settings,
  FolderTree,
  BookOpen,
  MessageSquareQuote,
  Users,
  Sparkles,
  Menu,
  X,
  ArrowLeft,
  ShoppingBag,
} from "lucide-react";
import AdminNotificationBell from "@/components/AdminNotificationBell";
import { LogoutButton } from "@/components/logout-button";

interface AdminSidebarProps {
  adminDisplayName: string;
  adminEmail: string;
  adminAvatarUrl?: string;
  children: React.ReactNode;
}

export default function AdminSidebar({
  adminDisplayName,
  adminEmail,
  adminAvatarUrl = "",
  children,
}: AdminSidebarProps) {
  const pathname = usePathname();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [pendingOrders, setPendingOrders] = useState(0);
  const [pendingReviews, setPendingReviews] = useState(0);

  // Fetch jumlah pesanan & ulasan pending
  useEffect(() => {
    const fetchPending = async () => {
      try {
        const res = await fetch("/api/admin/orders?status=pending", { cache: "no-store" });
        const json = await res.json();
        if (json.success) setPendingOrders(json.total ?? json.orders?.length ?? 0);
      } catch {}

      try {
        const revRes = await fetch("/api/admin/reviews", { cache: "no-store" });
        const revJson = await revRes.json();
        if (revJson.success && Array.isArray(revJson.reviews)) {
          setPendingReviews(revJson.reviews.filter((r: any) => r.status === "pending").length);
        }
      } catch {}
    };
    fetchPending();
    const interval = setInterval(fetchPending, 30000); // refresh tiap 30 detik
    return () => clearInterval(interval);
  }, []);

  // Otomatis tutup drawer di mobile setiap kali halaman berpindah
  useEffect(() => {
    setIsMobileOpen(false);
  }, [pathname]);

  // Kunci scroll body saat drawer terbuka di mobile
  useEffect(() => {
    if (isMobileOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => {
      document.body.style.overflow = "";
    };
  }, [isMobileOpen]);

  // Tutup drawer jika menekan tombol Escape
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setIsMobileOpen(false);
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const navItems = [
    {
      href: "/admin",
      label: "Kelola Produk",
      icon: LayoutGrid,
      exact: true,
    },
    {
      href: "/admin/orders",
      label: "Pesanan",
      icon: ShoppingBag,
      badge: pendingOrders > 0 ? pendingOrders : undefined,
    },
    {
      href: "/admin/analytics",
      label: "Statistik",
      icon: BarChart3,
    },
    {
      href: "/admin/categories",
      label: "Kategori",
      icon: FolderTree,
    },
    {
      href: "/admin/reviews",
      label: "Ulasan",
      icon: Star,
      badge: pendingReviews > 0 ? pendingReviews : undefined,
    },
    {
      href: "/admin/blog",
      label: "Blog",
      icon: BookOpen,
    },
    {
      href: "/admin/catatan",
      label: "Catatan",
      icon: MessageSquareQuote,
    },
    {
      href: "/admin/users",
      label: "Kelola User",
      icon: Users,
    },
    {
      href: "/admin/settings",
      label: "Pengaturan",
      icon: Settings,
    },
  ];

  const isItemActive = (item: (typeof navItems)[0]) => {
    return item.exact ? pathname === item.href : pathname.startsWith(item.href);
  };

  const renderNavContent = () => (
    <>
      {/* Profil Admin */}
      <Link
        href="/admin/settings"
        onClick={() => setIsMobileOpen(false)}
        className="flex items-center gap-2.5 p-2 rounded-xl bg-secondary/40 hover:bg-secondary/70 border border-border/60 transition-all group shadow-cartoon-sm"
        title="Pengaturan profil admin"
      >
        <div className="h-8 w-8 shrink-0 rounded-full bg-primary/10 flex items-center justify-center border-2 border-primary/30 shadow-cartoon-sm group-hover:scale-105 transition-transform overflow-hidden">
          {adminAvatarUrl ? (
            <img src={adminAvatarUrl} alt={adminDisplayName || "Admin"} className="h-full w-full object-cover" />
          ) : (
            <span className="text-xs font-black text-primary leading-none">
              {(adminDisplayName || adminEmail || "A").charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1 leading-tight">
          <p className="text-xs font-black text-foreground truncate group-hover:text-primary transition-colors">
            {adminDisplayName}
          </p>
          <p className="text-[10px] font-semibold text-muted-foreground truncate">
            {adminEmail}
          </p>
        </div>
      </Link>

      {/* Tombol Tambah Produk */}
      <Link
        href="/admin/outfit/new"
        onClick={() => setIsMobileOpen(false)}
        className="cartoon-btn shimmer flex items-center justify-center gap-1.5 px-3 py-1.5 text-xs font-black bg-primary text-white shadow-cartoon-sm hover:scale-[1.02] active:scale-95 transition-all rounded-xl w-full"
      >
        <PlusCircle className="h-3.5 w-3.5 shrink-0" />
        <span>Tambah Produk</span>
      </Link>

      {/* Daftar Navigasi Ringkas & Rapat */}
      <div className="space-y-0.5">
        <p className="px-2 pb-0.5 text-[9px] font-black uppercase tracking-wider text-muted-foreground/70">
          Menu Navigasi
        </p>
        <nav className="space-y-0.5" aria-label="Navigasi admin">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = isItemActive(item);

            return (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setIsMobileOpen(false)}
                className={`group flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-black transition-all ${
                  isActive
                    ? "bg-primary text-white shadow-cartoon-sm translate-x-0.5"
                    : "text-foreground/75 hover:bg-secondary/70 hover:text-foreground hover:translate-x-0.5"
                }`}
              >
                <div
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-lg transition-colors ${
                    isActive
                      ? "bg-white/20 text-white"
                      : "bg-primary/10 text-primary group-hover:bg-primary/20"
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <span className="truncate flex-1">{item.label}</span>
                {(item as any).badge !== undefined && (
                  <span className={`inline-flex items-center justify-center min-w-[18px] h-4 px-1 rounded-full text-[9px] font-black ${
                    isActive ? "bg-white/30 text-white" : "bg-red-500 text-white"
                  }`}>
                    {(item as any).badge > 9 ? "9+" : (item as any).badge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </>
  );

  return (
    <div className="min-h-screen bg-background">
      {/* ─── SIDEBAR DESKTOP (Fixed di kiri) ─── */}
      <aside className="hidden md:flex fixed top-0 bottom-0 left-0 w-64 z-40 flex-col bg-white/95 backdrop-blur-xl border-r border-border/80 shadow-cartoon-sm">
        {/* Garis aksen rose hangat */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        {/* Header Sidebar Brand */}
        <div className="p-3.5 border-b border-border/80 shrink-0">
          <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider bg-secondary text-foreground px-3 py-1 rounded-full border border-border shadow-cartoon-sm w-full justify-center">
            <Sparkles className="h-3.5 w-3.5 text-primary" /> Panel Admin
          </span>
        </div>

        {/* Konten Scrollable Sidebar */}
        <div className="flex-1 overflow-y-auto p-3 space-y-2.5 [scrollbar-width:thin]">
          {renderNavContent()}

          {/* Tautan Kembali ke Website tepat di bawah menu */}
          <div className="pt-2 border-t border-border/80">
            <Link
              href="/"
              className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary/60 transition-colors"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Kembali ke Website</span>
            </Link>
          </div>
        </div>
      </aside>

      {/* ─── HEADER MOBILE (Fixed di atas) ─── */}
      <header className="md:hidden fixed top-0 left-0 right-0 z-30 h-14 border-b border-border/80 bg-white/95 backdrop-blur-xl px-3 flex items-center justify-between shadow-cartoon-sm pt-[env(safe-area-inset-top,0px)]">
        {/* Garis aksen rose hangat */}
        <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setIsMobileOpen(true)}
            aria-label="Buka Menu Navigasi"
            className="flex h-9 w-9 items-center justify-center rounded-xl border border-border bg-white text-foreground shadow-cartoon-sm active:scale-95 transition-transform"
          >
            <Menu className="h-4 w-4" />
          </button>
          <span className="text-xs font-black uppercase tracking-wider bg-secondary text-foreground px-2.5 py-1 rounded-full border border-border shadow-cartoon-sm flex items-center gap-1">
            <Sparkles className="h-3 w-3 text-primary" /> Admin
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <AdminNotificationBell />
          <LogoutButton compact />
        </div>
      </header>

      {/* ─── DRAWER SIDEBAR MOBILE (Slide-in) ─── */}
      {isMobileOpen && (
        <div className="md:hidden fixed inset-0 z-50">
          {/* Overlay backdrop hitam transparan */}
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-sm transition-opacity"
            onClick={() => setIsMobileOpen(false)}
            aria-hidden="true"
          />

          {/* Panel Drawer Ringkas & Berjarak Rapat */}
          <aside
            className="fixed inset-y-0 left-0 w-64 max-w-[85vw] bg-white border-r border-border shadow-cartoon-xl flex flex-col z-50 overflow-y-auto [scrollbar-width:none]"
            role="dialog"
            aria-modal="true"
            aria-label="Menu navigasi admin"
          >
            {/* Garis aksen rose hangat */}
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-primary/50 to-transparent" />

            {/* Header Drawer */}
            <div className="p-3 flex items-center justify-between border-b border-border/80 shrink-0">
              <span className="flex items-center gap-1.5 text-xs font-black uppercase tracking-wider bg-secondary text-foreground px-2.5 py-1 rounded-full border border-border shadow-cartoon-sm">
                <Sparkles className="h-3.5 w-3.5 text-primary" /> Panel Admin
              </span>
              <button
                type="button"
                onClick={() => setIsMobileOpen(false)}
                aria-label="Tutup Menu Navigasi"
                className="flex h-7 w-7 items-center justify-center rounded-full border border-border bg-secondary text-foreground active:scale-95 transition-transform"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Konten Menu Rapat & Pas 1 Layar Tanpa Perlu Scroll */}
            <div className="p-3 space-y-2">
              {renderNavContent()}

              {/* Tautan dan Aksi diletakkan langsung dekat di bawah menu */}
              <div className="pt-2 border-t border-border/70 space-y-1">
                <Link
                  href="/"
                  onClick={() => setIsMobileOpen(false)}
                  className="flex items-center gap-2 px-2.5 py-1.5 rounded-xl text-xs font-bold text-muted-foreground hover:text-foreground hover:bg-secondary/50 transition-colors"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  <span>Kembali ke Website</span>
                </Link>
                <div className="pt-1 border-t border-border/50">
                  <LogoutButton />
                </div>
              </div>
            </div>
          </aside>
        </div>
      )}

      {/* ─── KONTEN UTAMA (Dengan padding offset sidebar) ─── */}
      <div className="md:pl-64 flex flex-col min-h-screen">
        {/* Header Desktop Atas (untuk Notifikasi & Logout) */}
        <header className="hidden md:flex sticky top-0 z-30 h-16 border-b border-border/80 bg-white/80 backdrop-blur-xl px-6 sm:px-8 items-center justify-between shadow-cartoon-sm">
          <div className="flex items-center gap-2">
            <span className="text-xs font-black uppercase tracking-wider bg-secondary text-foreground px-3 py-1 rounded-full border border-border shadow-cartoon-sm flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5 text-primary" /> Pusat Kontrol
            </span>
          </div>

          <div className="flex items-center gap-2">
            <AdminNotificationBell />
            <LogoutButton />
          </div>
        </header>

        {/* Area Halaman */}
        <div className="flex-1 pt-14 md:pt-0 pb-16">{children}</div>
      </div>
    </div>
  );
}
