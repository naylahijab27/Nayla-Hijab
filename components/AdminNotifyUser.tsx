"use client";

/**
 * components/AdminNotifyUser.tsx
 * Form di admin untuk kirim notifikasi konfirmasi pesanan ke user.
 */

import { useState } from "react";
import { Bell, Send, CheckCircle2, Loader2 } from "lucide-react";

export default function AdminNotifyUser() {
  const [userId, setUserId] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<{ ok: boolean; msg: string } | null>(null);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    if (!message.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      const res = await fetch("/api/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: userId.trim() || undefined,
          role: userId.trim() ? "user" : "user",
          title: "✅ Pesanan Dikonfirmasi!",
          body: message.trim(),
          url: "/",
        }),
      });

      const json = await res.json();
      if (json.success) {
        setResult({ ok: true, msg: "Notifikasi berhasil dikirim ke user." });
        setMessage("");
        setUserId("");
      } else {
        setResult({ ok: false, msg: json.error || "Gagal mengirim notifikasi." });
      }
    } catch {
      setResult({ ok: false, msg: "Gagal menghubungi server." });
    } finally {
      setLoading(false);
    }
  }

  async function handleBroadcast() {
    if (!confirm("Kirim notifikasi broadcast ke semua user?")) return;
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch("/api/push/send", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          role: "user",
          title: "📢 Pesan dari Nayla Hijab",
          body: message.trim() || "Ada kabar baru dari Nayla Hijab! Cek sekarang.",
          url: "/",
        }),
      });
      const json = await res.json();
      setResult({ ok: json.success, msg: json.success ? "Broadcast terkirim!" : json.error });
    } catch {
      setResult({ ok: false, msg: "Gagal broadcast." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="cartoon-card bg-white/80 p-5 space-y-4">
      <div className="flex items-center gap-2">
        <div className="h-8 w-8 rounded-xl bg-primary/10 border border-primary/20 flex items-center justify-center">
          <Bell className="h-4 w-4 text-primary" />
        </div>
        <div>
          <h3 className="text-sm font-black text-foreground">Kirim Notifikasi ke User</h3>
          <p className="text-[11px] text-foreground/50 font-medium">Konfirmasi pesanan atau pesan lain ke pembeli</p>
        </div>
      </div>

      <form onSubmit={handleSend} className="space-y-3">
        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground/70">
            User ID (opsional – kosongkan untuk broadcast)
          </label>
          <input
            type="text"
            value={userId}
            onChange={(e) => setUserId(e.target.value)}
            placeholder="UUID user (contoh: a3b7c...) atau kosongkan"
            className="w-full border border-border rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 bg-secondary/30"
          />
        </div>

        <div className="space-y-1.5">
          <label className="text-xs font-bold text-foreground/70">
            Pesan Notifikasi <span className="text-red-400">*</span>
          </label>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Pesanan Anda sudah dikonfirmasi! Silakan tunggu konfirmasi pengiriman..."
            rows={3}
            className="w-full border border-border rounded-xl px-3 py-2 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-primary/30 bg-secondary/30 resize-none"
            required
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading || !message.trim()}
            className="flex-1 flex items-center justify-center gap-1.5 bg-primary text-white px-4 py-2 rounded-xl text-xs font-black shadow-cartoon-sm hover:scale-105 transition-all disabled:opacity-50"
          >
            {loading ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Send className="h-3.5 w-3.5" />}
            {userId.trim() ? "Kirim ke User" : "Kirim ke Semua"}
          </button>
          <button
            type="button"
            onClick={handleBroadcast}
            disabled={loading}
            className="flex items-center gap-1.5 border border-border bg-white px-3 py-2 rounded-xl text-xs font-black shadow-cartoon-sm hover:scale-105 transition-all disabled:opacity-50"
          >
            📢 Broadcast
          </button>
        </div>
      </form>

      {result && (
        <div className={`flex items-center gap-2 p-3 rounded-xl text-xs font-bold ${
          result.ok
            ? "bg-green-50 text-green-700 border border-green-200"
            : "bg-red-50 text-red-600 border border-red-200"
        }`}>
          {result.ok && <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />}
          {result.msg}
        </div>
      )}
    </div>
  );
}
