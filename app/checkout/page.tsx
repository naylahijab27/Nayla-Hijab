"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft,
  ShoppingBag,
  User,
  Phone,
  MapPin,
  CreditCard,
  CheckCircle2,
  Loader2,
  Package,
  Truck,
} from "lucide-react";
import { getCart, clearCart, CartItem } from "@/lib/cart";
import { useShippingFee } from "@/lib/shipping";
import { formatCurrency, PAYMENT_LABELS } from "@/lib/orders";
import type { PaymentMethod } from "@/lib/orders";

const PAYMENT_OPTIONS: { value: PaymentMethod; label: string; icon: string; desc: string }[] = [
  { value: "cod", label: "Bayar di Tempat (COD)", icon: "💵", desc: "Bayar langsung ke kurir saat paket tiba" },
  { value: "transfer", label: "Transfer Bank", icon: "🏦", desc: "Transfer ke rekening BCA/BRI sebelum dikemas" },
  { value: "qris", label: "QRIS", icon: "📱", desc: "Scan QR dari dompet digital manapun" },
];

export default function CheckoutPage() {
  const router = useRouter();
  const [cartItems, setCartItems] = useState<CartItem[]>([]);
  const [mounted, setMounted] = useState(false);
  const { shippingFee } = useShippingFee();

  // Form state
  const [buyerName, setBuyerName] = useState("");
  const [buyerPhone, setBuyerPhone] = useState("");
  const [buyerEmail, setBuyerEmail] = useState("");
  const [address, setAddress] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>("cod");
  const [notes, setNotes] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState("");

  // Prefill dari session
  useEffect(() => {
    setCartItems(getCart());
    setMounted(true);

    // Ambil data user dari session
    const fetchUser = async () => {
      try {
        const { createClient } = await import("@/lib/supabase/client");
        const supabase = createClient();
        const { data: { session } } = await supabase.auth.getSession();
        if (session?.user) {
          const u = session.user;
          setBuyerEmail(u.email || "");
          const name =
            u.user_metadata?.username ||
            u.user_metadata?.name ||
            u.email?.split("@")[0] || "";
          if (name) setBuyerName(name);
        }
      } catch {}
    };
    fetchUser();
  }, []);

  const subtotal = cartItems.reduce(
    (s, it) => s + (it.price || 0) * (it.quantity || 1),
    0
  );
  const total = subtotal + shippingFee;

  const handleSubmit = useCallback(
    async (e: React.FormEvent) => {
      e.preventDefault();
      setError("");

      if (!buyerName.trim()) return setError("Nama penerima wajib diisi.");
      if (!buyerPhone.trim()) return setError("Nomor WhatsApp wajib diisi.");
      if (!address.trim()) return setError("Alamat pengiriman wajib diisi.");
      if (cartItems.length === 0) return setError("Keranjang belanja kosong.");

      setIsSubmitting(true);
      try {
        const res = await fetch("/api/orders", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            buyer_name: buyerName.trim(),
            buyer_phone: buyerPhone.trim(),
            buyer_email: buyerEmail.trim(),
            address: address.trim(),
            payment_method: paymentMethod,
            notes: notes.trim(),
            subtotal,
            shipping_fee: shippingFee,
            items: cartItems.map((it) => ({
              item_id: it.id,
              outfit_id: it.outfitId,
              name: it.name,
              brand: it.brand,
              variant_name: (it as any).variantName || "",
              image_url: it.outfitImage || "",
              price: it.price || 0,
              quantity: it.quantity || 1,
            })),
          }),
        });

        const json = await res.json();
        if (!json.success) {
          if (res.status === 401) {
            setError("Silakan login terlebih dahulu untuk memesan.");
            setTimeout(() => router.push("/auth/login?next=/checkout"), 1500);
          } else {
            setError(json.message || "Gagal membuat pesanan.");
          }
          return;
        }

        // Kosongkan cart dan arahkan ke halaman sukses/struk
        clearCart();
        router.push(`/account/orders/${json.order.id}?new=1`);
      } catch (err: any) {
        setError("Terjadi kesalahan. Silakan coba lagi.");
      } finally {
        setIsSubmitting(false);
      }
    },
    [
      buyerName, buyerPhone, buyerEmail, address,
      paymentMethod, notes, cartItems, subtotal, shippingFee, router,
    ]
  );

  if (!mounted) return null;

  if (cartItems.length === 0) {
    return (
      <main className="container max-w-lg py-16 px-4 text-center space-y-5">
        <div className="mx-auto h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center">
          <ShoppingBag className="h-8 w-8 text-primary" />
        </div>
        <h1 className="text-xl font-black font-nunito">Keranjang Kosong</h1>
        <p className="text-sm text-foreground/60">Tambahkan produk ke keranjang sebelum checkout.</p>
        <Link
          href="/katalog"
          className="inline-flex items-center gap-2 bg-primary text-white px-6 py-3 rounded-2xl text-sm font-black hover:scale-105 transition-all"
        >
          <ShoppingBag className="h-4 w-4" /> Belanja Sekarang
        </Link>
      </main>
    );
  }

  return (
    <main className="container max-w-5xl py-6 sm:py-10 px-3 sm:px-6">
      <Link
        href="/cart"
        className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-black text-foreground shadow-cartoon-sm hover:-translate-y-1 hover:shadow-cartoon active:scale-95 transition-all mb-6"
      >
        <ArrowLeft className="h-3.5 w-3.5" /> Kembali ke Keranjang
      </Link>

      <div className="flex items-center gap-3 mb-6">
        <div className="h-11 w-11 rounded-2xl bg-primary text-white flex items-center justify-center shadow-cartoon-sm shrink-0">
          <Package className="h-5 w-5" />
        </div>
        <div>
          <h1 className="text-2xl font-black font-nunito tracking-tight">Checkout Pesanan</h1>
          <p className="text-xs text-foreground/60">Isi data pengiriman dan metode pembayaran</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* ── Kolom Kiri: Form ── */}
          <div className="lg:col-span-3 space-y-5">
            {/* Data Penerima */}
            <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 space-y-4 shadow-cartoon-sm">
              <div className="flex items-center gap-2 mb-1">
                <User className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-black font-nunito">Data Penerima</h2>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="text-xs font-bold text-foreground/70 block mb-1.5">
                    Nama Lengkap Penerima <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    placeholder="mis. Alif Surya"
                    className="w-full border border-border rounded-xl px-4 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                    required
                  />
                </div>
                <div>
                  <label className="text-xs font-bold text-foreground/70 block mb-1.5">
                    Nomor WhatsApp <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-foreground/40" />
                    <input
                      type="tel"
                      value={buyerPhone}
                      onChange={(e) => setBuyerPhone(e.target.value)}
                      placeholder="mis. 08123456789"
                      className="w-full pl-10 border border-border rounded-xl px-4 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                      required
                    />
                  </div>
                </div>
                <div>
                  <label className="text-xs font-bold text-foreground/70 block mb-1.5">
                    Email (opsional)
                  </label>
                  <input
                    type="email"
                    value={buyerEmail}
                    onChange={(e) => setBuyerEmail(e.target.value)}
                    placeholder="email@contoh.com"
                    className="w-full border border-border rounded-xl px-4 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all"
                  />
                </div>
              </div>
            </div>

            {/* Alamat Pengiriman */}
            <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 space-y-4 shadow-cartoon-sm">
              <div className="flex items-center gap-2 mb-1">
                <MapPin className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-black font-nunito">Alamat Pengiriman</h2>
              </div>
              <textarea
                value={address}
                onChange={(e) => setAddress(e.target.value)}
                placeholder="Nama jalan, nomor rumah, RT/RW, kelurahan, kecamatan, kota, kode pos..."
                rows={4}
                className="w-full border border-border rounded-xl px-4 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary/50 transition-all resize-none"
                required
              />
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Catatan tambahan untuk kurir (opsional), mis. Pagar biru, titip ke tetangga jika tidak ada..."
                rows={2}
                className="w-full border border-border rounded-xl px-4 py-2.5 text-sm font-medium bg-white/70 focus:outline-none focus:ring-2 focus:ring-primary/20 transition-all resize-none text-foreground/70"
              />
            </div>

            {/* Metode Pembayaran */}
            <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 space-y-4 shadow-cartoon-sm">
              <div className="flex items-center gap-2 mb-1">
                <CreditCard className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-black font-nunito">Metode Pembayaran</h2>
              </div>
              <div className="space-y-2.5">
                {PAYMENT_OPTIONS.map((opt) => (
                  <label
                    key={opt.value}
                    className={`flex items-center gap-3.5 p-3.5 rounded-2xl border-2 cursor-pointer transition-all ${
                      paymentMethod === opt.value
                        ? "border-primary bg-primary/5 shadow-cartoon-sm"
                        : "border-border hover:border-primary/40 hover:bg-secondary/40"
                    }`}
                  >
                    <input
                      type="radio"
                      name="payment"
                      value={opt.value}
                      checked={paymentMethod === opt.value}
                      onChange={() => setPaymentMethod(opt.value)}
                      className="accent-primary"
                    />
                    <span className="text-xl">{opt.icon}</span>
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-black text-foreground block">{opt.label}</span>
                      <span className="text-[11px] text-foreground/50">{opt.desc}</span>
                    </div>
                    {paymentMethod === opt.value && (
                      <CheckCircle2 className="h-4 w-4 text-primary shrink-0" />
                    )}
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* ── Kolom Kanan: Ringkasan ── */}
          <div className="lg:col-span-2">
            <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 space-y-4 shadow-cartoon-sm sticky top-20">
              <div className="flex items-center gap-2">
                <ShoppingBag className="h-4 w-4 text-primary" />
                <h2 className="text-sm font-black font-nunito">Ringkasan Pesanan</h2>
              </div>

              {/* Item List */}
              <div className="space-y-3 max-h-56 overflow-y-auto pr-1">
                {cartItems.map((item) => (
                  <div key={item.id} className="flex items-start gap-3">
                    {item.outfitImage ? (
                      <img
                        src={item.outfitImage}
                        alt={item.name}
                        className="h-12 w-12 rounded-xl object-cover border border-border shrink-0 bg-secondary"
                      />
                    ) : (
                      <div className="h-12 w-12 rounded-xl bg-primary/10 flex items-center justify-center shrink-0 border border-border">
                        <Package className="h-5 w-5 text-primary/40" />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="text-xs font-black text-foreground truncate">{item.name}</p>
                      {item.brand && (
                        <p className="text-[11px] text-foreground/50">{item.brand}</p>
                      )}
                      {(item as any).variantName && (
                        <span className="inline-block text-[10px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full mt-0.5">
                          {(item as any).variantName}
                        </span>
                      )}
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-black text-foreground">
                        {item.price ? formatCurrency(item.price * (item.quantity || 1)) : "Lihat Toko"}
                      </p>
                      <p className="text-[11px] text-foreground/40">× {item.quantity}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Totals */}
              <div className="border-t border-dashed border-border pt-3 space-y-1.5">
                <div className="flex justify-between text-xs text-foreground/60">
                  <span>Subtotal ({cartItems.reduce((s, it) => s + it.quantity, 0)} item)</span>
                  <span className="font-bold">{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-xs text-foreground/60">
                  <span className="flex items-center gap-1">
                    <Truck className="h-3 w-3" /> Ongkos Kirim
                  </span>
                  <span className="font-bold">{formatCurrency(shippingFee)}</span>
                </div>
                <div className="flex justify-between text-sm font-black text-foreground pt-1 border-t border-border">
                  <span>Total Pembayaran</span>
                  <span className="text-primary">{formatCurrency(total)}</span>
                </div>
                <div className="text-[11px] text-foreground/50 mt-0.5">
                  Metode: <span className="font-bold text-foreground/70">{PAYMENT_LABELS[paymentMethod]}</span>
                </div>
              </div>

              {/* Error */}
              {error && (
                <div className="rounded-xl bg-red-50 border border-red-200 px-3 py-2.5 text-xs font-bold text-red-600">
                  {error}
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full flex items-center justify-center gap-2 bg-primary text-white py-3.5 px-6 rounded-2xl text-sm font-black shadow-cartoon hover:scale-[1.02] active:scale-95 transition-all disabled:opacity-70 disabled:cursor-not-allowed"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Memproses Pesanan…
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" />
                    Buat Pesanan & Cetak Struk
                  </>
                )}
              </button>

              <p className="text-[10px] text-center text-foreground/40 leading-relaxed">
                Dengan memesan, kamu setuju dengan syarat & ketentuan Nayla Hijab. Admin akan mengkonfirmasi pesanan dalam 1×24 jam.
              </p>
            </div>
          </div>
        </div>
      </form>
    </main>
  );
}
