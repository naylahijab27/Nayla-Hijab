"use client";

import { useState, useEffect } from "react";
import { Truck, Check, Save, AlertCircle } from "lucide-react";
import { getShippingFee, setShippingFee, MIN_SHIPPING_FEE } from "@/lib/shipping";

export default function AdminShippingEditor() {
  const [fee, setFee] = useState<number>(MIN_SHIPPING_FEE);
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Ambil dari server atau localStorage
    fetch("/api/admin/shipping")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.shippingFee) {
          setFee(data.shippingFee);
        } else {
          setFee(getShippingFee());
        }
      })
      .catch(() => {
        setFee(getShippingFee());
      });
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSuccess(false);

    if (fee < MIN_SHIPPING_FEE) {
      setError(`Biaya ongkir minimal adalah Rp ${MIN_SHIPPING_FEE.toLocaleString("id-ID")}`);
      return;
    }

    setLoading(true);
    try {
      // Simpan ke API server
      await fetch("/api/admin/shipping", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ shippingFee: fee }),
      });

      // Simpan juga ke local client storage & broadcast
      setShippingFee(fee);

      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: any) {
      setError("Gagal menyimpan: " + err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="rounded-3xl border border-border bg-white/80 backdrop-blur-xl p-6 sm:p-8 shadow-cartoon-sm space-y-6">
      <div className="flex items-center gap-3 pb-4 border-b border-border/80">
        <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-amber-500/10 text-amber-600 border border-amber-500/20 shadow-xs">
          <Truck className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-black font-nunito text-foreground">
            Tarif Ongkos Kirim Kurir
          </h2>
          <p className="text-xs font-semibold text-foreground/60">
            Atur biaya ongkir kurir pengiriman (minimal Rp {MIN_SHIPPING_FEE.toLocaleString("id-ID")}).
          </p>
        </div>
      </div>

      <form onSubmit={handleSave} className="space-y-4 max-w-md">
        <div>
          <label className="block text-xs font-bold text-foreground mb-1.5">
            Biaya Ongkir Kurir (Rp)
          </label>
          <div className="relative">
            <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-xs font-black text-foreground/50">
              Rp
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={fee ? fee.toLocaleString("id-ID") : ""}
              onChange={(e) => {
                const raw = e.target.value.replace(/[^\d]/g, "");
                setFee(raw ? parseInt(raw, 10) : 0);
              }}
              placeholder="10.000"
              className="w-full rounded-2xl border border-border bg-background pl-10 pr-4 py-2.5 text-sm font-bold text-foreground shadow-cartoon-sm focus:border-primary focus:outline-none"
            />
          </div>
          <p className="text-[11px] text-foreground/50 mt-1 font-medium">
            * Biaya ini otomatis ditambahkan ke total belanja & tercetak di struk pesanan pembeli.
          </p>
        </div>

        {error && (
          <div className="flex items-center gap-2 text-xs font-bold text-red-600 bg-red-50 p-3 rounded-xl border border-red-200">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div className="flex items-center gap-2 text-xs font-bold text-emerald-700 bg-emerald-50 p-3 rounded-xl border border-emerald-200">
            <Check className="h-4 w-4 shrink-0" />
            <span>Tarif ongkir berhasil disimpan!</span>
          </div>
        )}

        <button
          type="submit"
          disabled={loading}
          className="cartoon-btn inline-flex items-center gap-2 px-5 py-2.5 text-xs font-black text-white bg-primary hover:bg-primary/90 rounded-2xl shadow-cartoon-sm transition-all active:scale-95 disabled:opacity-50"
        >
          <Save className="h-4 w-4" />
          <span>{loading ? "Menyimpan..." : "Simpan Tarif Ongkir"}</span>
        </button>
      </form>
    </div>
  );
}
