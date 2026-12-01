"use client";

import { useEffect, useState } from "react";
import { BellRing, X } from "lucide-react";

const DISMISS_KEY = "nayla_notif_prompt_dismissed";

export default function NotificationPromptModal() {
  const [open, setOpen] = useState(false);
  const [role, setRole] = useState<"admin" | "user" | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined" || !("Notification" in window)) return;
    if (Notification.permission !== "default") return;
    try {
      if (localStorage.getItem(DISMISS_KEY) === "1") return;
    } catch {}

    let cancelled = false;
    fetch("/api/auth/me", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data?.isAuth) {
          setRole(data.isAdmin ? "admin" : "user");
          setOpen(true);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const handleDismiss = () => {
    try {
      localStorage.setItem(DISMISS_KEY, "1");
    } catch {}
    setOpen(false);
  };

  const handleEnable = async () => {
    if (!("Notification" in window)) return;
    setLoading(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission === "granted" && "serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.ready.catch(() => null);
        const vapidKey = process.env.NEXT_PUBLIC_VAPID_PUBLIC_KEY;
        if (reg && vapidKey) {
          const sub = await reg.pushManager.subscribe({
            userVisibleOnly: true,
            applicationServerKey: vapidKey,
          });
          await fetch("/api/push/subscribe", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ subscription: sub.toJSON(), role }),
          });
        }
      }
    } catch {
      // abaikan error subscribe
    } finally {
      setLoading(false);
      setOpen(false);
    }
  };

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div
        className="relative w-full max-w-sm rounded-[2rem] border-2 border-border bg-white p-6 shadow-cartoon-lg text-center space-y-4 animate-in zoom-in-95 duration-200"
        role="dialog"
        aria-modal="true"
      >
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="Tutup"
          className="absolute right-4 top-4 p-1.5 rounded-full text-foreground/50 hover:bg-muted/50 hover:text-foreground"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border-2 border-border bg-secondary text-primary shadow-cartoon-sm">
          <BellRing className="h-8 w-8" />
        </div>

        <div className="space-y-1.5">
          <h3 className="text-lg font-black font-nunito text-foreground">
            Aktifkan Notifikasi
          </h3>
          <p className="text-xs sm:text-sm font-bold text-foreground/70 leading-relaxed">
            {role === "admin"
              ? "Aktifkan notifikasi di HP atau browser Anda agar langsung tahu saat ada pesanan baru masuk."
              : "Aktifkan notifikasi di HP atau browser Anda agar langsung tahu saat pesanan diterima/ditolak dan saat kurir sudah sampai."}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row gap-2 pt-1">
          <button
            type="button"
            onClick={handleDismiss}
            className="flex-1 py-2.5 rounded-xl border border-border bg-white text-xs font-black text-foreground hover:bg-muted/40"
          >
            Nanti Saja
          </button>
          <button
            type="button"
            onClick={handleEnable}
            disabled={loading}
            className="flex-1 py-2.5 rounded-xl bg-primary text-white text-xs font-black hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? "Mengaktifkan..." : "Aktifkan Sekarang"}
          </button>
        </div>
      </div>
    </div>
  );
}
