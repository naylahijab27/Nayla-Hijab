"use client";

import { useEffect, useState, useCallback, useRef } from "react";
import { useParams, useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeft, Package, Printer, MapPin, Star, CheckCircle2,
  Loader2, Clock, Truck, Phone, MessageCircle, RefreshCw,
} from "lucide-react";
import {
  Order, OrderStatus, STATUS_LABELS, STATUS_ICONS,
  STATUS_FLOW, formatCurrency, formatOrderDate, getStatusIndex,
  PAYMENT_LABELS,
} from "@/lib/orders";
import OrderReceiptModal from "@/components/OrderReceiptModal";
import CourierTracker from "@/components/CourierTracker";

const RATING_LABELS = ["", "Sangat Buruk", "Buruk", "Cukup", "Baik", "Sangat Baik"];

export default function OrderDetailPage() {
  const { id } = useParams<{ id: string }>();
  const searchParams = useSearchParams();
  const router = useRouter();
  const isNew = searchParams.get("new") === "1";

  const [order, setOrder] = useState<Order & {
    order_items: any[];
    order_status_histories: any[];
    courier_ratings: any[];
    courier_locations: any[];
  } | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [showReceipt, setShowReceipt] = useState(false);

  // Rating state
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [review, setReview] = useState("");
  const [isRating, setIsRating] = useState(false);
  const [ratingError, setRatingError] = useState("");

  const fetchOrder = useCallback(async () => {
    try {
      const res = await fetch(`/api/orders/${id}`, { cache: "no-store" });
      const json = await res.json();
      if (!json.success) {
        if (res.status === 401) {
          router.push("/auth/login?next=/account/orders");
          return;
        }
        setError(json.message || "Pesanan tidak ditemukan.");
        return;
      }
      setOrder(json.order);
    } catch {
      setError("Gagal memuat detail pesanan.");
    } finally {
      setLoading(false);
    }
  }, [id, router]);

  useEffect(() => {
    fetchOrder();
  }, [fetchOrder]);

  // Auto-open struk jika pesanan baru
  useEffect(() => {
    if (isNew && order) {
      setShowReceipt(true);
    }
  }, [isNew, order]);

  const handleSendRating = async () => {
    if (!rating) return setRatingError("Pilih minimal 1 bintang.");
    setIsRating(true);
    setRatingError("");
    try {
      const res = await fetch(`/api/orders/${id}/rate`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ rating, review }),
      });
      const json = await res.json();
      if (!json.success) {
        setRatingError(json.message || "Gagal mengirim rating.");
        return;
      }
      await fetchOrder(); // Refresh data
    } catch {
      setRatingError("Terjadi kesalahan. Coba lagi.");
    } finally {
      setIsRating(false);
    }
  };

  if (loading) {
    return (
      <main className="container max-w-3xl py-16 px-4 flex items-center justify-center gap-3 text-foreground/60">
        <Loader2 className="h-5 w-5 animate-spin" />
        <span className="text-sm font-bold">Memuat detail pesanan…</span>
      </main>
    );
  }

  if (error || !order) {
    return (
      <main className="container max-w-lg py-16 px-4 text-center space-y-4">
        <Package className="h-12 w-12 mx-auto text-foreground/30" />
        <p className="text-sm font-bold text-foreground/60">{error || "Pesanan tidak ditemukan."}</p>
        <Link href="/account/orders" className="inline-flex items-center gap-2 text-primary font-black text-sm">
          <ArrowLeft className="h-4 w-4" /> Kembali ke Pesanan Saya
        </Link>
      </main>
    );
  }

  const hasRated = order.courier_ratings?.length > 0;
  const statusIdx = getStatusIndex(order.status as OrderStatus);
  const isCancelled = order.status === "cancelled";
  const activeSteps = isCancelled ? [] : STATUS_FLOW;

  return (
    <>
      <main className="container max-w-3xl py-6 sm:py-10 px-3 sm:px-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between gap-4">
          <Link
            href="/account/orders"
            className="inline-flex items-center gap-2 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-black text-foreground shadow-cartoon-sm hover:-translate-y-1 hover:shadow-cartoon active:scale-95 transition-all"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Pesanan Saya
          </Link>
          <div className="flex items-center gap-2">
            <button
              onClick={fetchOrder}
              className="p-2 rounded-xl border border-border bg-white hover:bg-secondary text-foreground/60 transition-all"
              title="Refresh"
            >
              <RefreshCw className="h-4 w-4" />
            </button>
            <button
              onClick={() => setShowReceipt(true)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-white px-3.5 py-1.5 text-xs font-black text-foreground shadow-cartoon-sm hover:-translate-y-1 hover:shadow-cartoon active:scale-95 transition-all"
            >
              <Printer className="h-3.5 w-3.5" /> Cetak Struk
            </button>
          </div>
        </div>

        {/* Status Hero */}
        <div className={`rounded-3xl p-5 sm:p-6 border-2 ${
          isCancelled
            ? "border-red-200 bg-red-50"
            : order.status === "completed"
            ? "border-green-200 bg-green-50"
            : "border-primary/30 bg-gradient-to-br from-primary/5 via-primary/3 to-white"
        }`}>
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-1">
              <span className="text-2xl">{STATUS_ICONS[order.status as OrderStatus]}</span>
              <h1 className="text-lg font-black font-nunito text-foreground">
                {STATUS_LABELS[order.status as OrderStatus]}
              </h1>
              <p className="text-xs font-bold text-foreground/60">
                Pesanan #{order.order_number}
              </p>
              <p className="text-[11px] text-foreground/50">
                {formatOrderDate(order.created_at)}
              </p>
            </div>
            <div className="text-right">
              <p className="text-xs text-foreground/50">Total Bayar</p>
              <p className="text-xl font-black text-primary">{formatCurrency(order.total)}</p>
              <p className="text-[11px] text-foreground/50 mt-0.5">
                {PAYMENT_LABELS[order.payment_method as keyof typeof PAYMENT_LABELS]}
              </p>
            </div>
          </div>

          {isCancelled && order.cancel_reason && (
            <div className="mt-3 pt-3 border-t border-red-200 text-xs font-bold text-red-600">
              Alasan: {order.cancel_reason}
            </div>
          )}

          {/* Hubungi Admin */}
          <div className="mt-4">
            <a
              href={`https://wa.me/6282321863369?text=${encodeURIComponent(`Halo Admin Nayla Hijab, saya ingin menanyakan pesanan #${order.order_number}.`)}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#25D366] text-white text-xs font-black rounded-xl hover:scale-105 transition-all"
            >
              <MessageCircle className="h-3.5 w-3.5" /> Hubungi Admin
            </a>
          </div>
        </div>

        {/* Timeline Status */}
        {!isCancelled && (
          <div className="rounded-3xl border border-border bg-white p-5 sm:p-6 shadow-cartoon-sm">
            <h2 className="text-sm font-black font-nunito mb-4">Progres Pesanan</h2>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-border" />
              <div className="space-y-4">
                {activeSteps.map((step, i) => {
                  const done = i < statusIdx;
                  const active = i === statusIdx;
                  const histEntry = order.order_status_histories?.find(
                    (h: any) => h.status === step
                  );
                  return (
                    <div key={step} className="relative pl-10">
                      <div className={`absolute left-0 h-8 w-8 rounded-full border-2 flex items-center justify-center text-sm transition-all ${
                        done
                          ? "bg-primary border-primary text-white"
                          : active
                          ? "bg-primary/20 border-primary text-primary animate-pulse"
                          : "bg-white border-border text-foreground/30"
                      }`}>
                        {done ? "✓" : STATUS_ICONS[step]}
                      </div>
                      <div className="pt-1">
                        <p className={`text-xs font-black ${
                          active ? "text-primary" : done ? "text-foreground" : "text-foreground/40"
                        }`}>
                          {STATUS_LABELS[step]}
                        </p>
                        {histEntry && (
                          <p className="text-[10px] text-foreground/50 flex items-center gap-1 mt-0.5">
                            <Clock className="h-3 w-3" />
                            {formatOrderDate(histEntry.created_at)}
                            {histEntry.note && histEntry.note !== STATUS_LABELS[step] &&
                              ` · ${histEntry.note}`}
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* Live Tracking */}
        {order.status === "shipping" && (
          <CourierTracker orderId={id} />
        )}

        {/* Form Rating – tampil ketika status delivered dan belum rating */}
        {order.status === "delivered" && !hasRated && (
          <div className="rounded-3xl border-2 border-amber-300/60 bg-amber-50 p-5 sm:p-6 space-y-4">
            <div className="flex items-center gap-2">
              <Star className="h-5 w-5 text-amber-500 fill-amber-500" />
              <h2 className="text-sm font-black font-nunito text-foreground">
                Beri Rating untuk Kurir 🌟
              </h2>
            </div>
            <p className="text-xs text-foreground/60">
              Pesanan kamu sudah sampai! Berikan penilaian untuk kurir Nayla Hijab agar kami terus meningkatkan kualitas pelayanan.
            </p>

            {/* Bintang */}
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="transition-all hover:scale-110 active:scale-95"
                  aria-label={`${star} bintang`}
                >
                  <Star
                    className={`h-9 w-9 transition-colors ${
                      star <= (hoverRating || rating)
                        ? "fill-amber-400 text-amber-400"
                        : "fill-transparent text-foreground/20"
                    }`}
                  />
                </button>
              ))}
              {(hoverRating || rating) > 0 && (
                <span className="text-xs font-black text-amber-600 ml-1">
                  {RATING_LABELS[hoverRating || rating]}
                </span>
              )}
            </div>

            {/* Ulasan opsional */}
            <textarea
              value={review}
              onChange={(e) => setReview(e.target.value)}
              placeholder="Ceritakan pengalaman pengiriman kamu (opsional)..."
              rows={3}
              maxLength={500}
              className="w-full border border-amber-200 rounded-xl px-4 py-2.5 text-sm font-medium bg-white focus:outline-none focus:ring-2 focus:ring-amber-300/40 resize-none"
            />

            {ratingError && (
              <p className="text-xs font-bold text-red-500">{ratingError}</p>
            )}

            <button
              onClick={handleSendRating}
              disabled={isRating || !rating}
              className="flex items-center gap-2 bg-amber-500 hover:bg-amber-600 text-white px-6 py-3 rounded-2xl text-sm font-black shadow-cartoon-sm hover:scale-105 active:scale-95 transition-all disabled:opacity-60"
            >
              {isRating ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Star className="h-4 w-4" />
              )}
              Kirim Rating
            </button>
          </div>
        )}

        {/* Rating sudah dikirim */}
        {hasRated && order.courier_ratings?.[0] && (
          <div className="rounded-3xl border border-green-200 bg-green-50 p-5 sm:p-6 space-y-2">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="h-5 w-5 text-green-600" />
              <h2 className="text-sm font-black font-nunito text-green-800">Rating Terkirim</h2>
            </div>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((s) => (
                <Star
                  key={s}
                  className={`h-5 w-5 ${
                    s <= order.courier_ratings[0].rating
                      ? "fill-amber-400 text-amber-400"
                      : "fill-transparent text-foreground/20"
                  }`}
                />
              ))}
              <span className="text-xs font-bold text-green-700 ml-1">
                {RATING_LABELS[order.courier_ratings[0].rating]}
              </span>
            </div>
            {order.courier_ratings[0].review && (
              <p className="text-xs text-foreground/60 italic">
                "{order.courier_ratings[0].review}"
              </p>
            )}
          </div>
        )}

        {/* Info Pesanan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {/* Produk yang dipesan */}
          <div className="rounded-3xl border border-border bg-white p-5 shadow-cartoon-sm">
            <h2 className="text-sm font-black font-nunito mb-3 flex items-center gap-1.5">
              <Package className="h-4 w-4 text-primary" /> Produk Dipesan
            </h2>
            <div className="space-y-2.5">
              {order.order_items?.map((item: any) => (
                <div key={item.id} className="flex gap-2.5">
                  {item.image_url ? (
                    <img
                      src={item.image_url}
                      alt={item.item_name}
                      className="h-11 w-11 rounded-xl object-cover border border-border shrink-0"
                    />
                  ) : (
                    <div className="h-11 w-11 rounded-xl bg-primary/10 flex items-center justify-center shrink-0">
                      <Package className="h-5 w-5 text-primary/40" />
                    </div>
                  )}
                  <div className="flex-1 min-w-0">
                    <p className="text-xs font-black truncate">{item.item_name}</p>
                    {item.item_brand && <p className="text-[11px] text-foreground/50">{item.item_brand}</p>}
                    {item.variant_name && (
                      <span className="text-[10px] font-bold bg-primary/10 text-primary px-1.5 py-0.5 rounded-full inline-block">
                        {item.variant_name}
                      </span>
                    )}
                    <p className="text-[11px] text-foreground/70 mt-0.5">
                      {formatCurrency(item.price)} × {item.quantity}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Info Pengiriman */}
          <div className="rounded-3xl border border-border bg-white p-5 shadow-cartoon-sm">
            <h2 className="text-sm font-black font-nunito mb-3 flex items-center gap-1.5">
              <Truck className="h-4 w-4 text-primary" /> Info Pengiriman
            </h2>
            <div className="space-y-2 text-xs">
              <div>
                <p className="text-foreground/50 font-bold">Penerima</p>
                <p className="font-black">{order.buyer_name}</p>
              </div>
              <div>
                <p className="text-foreground/50 font-bold">WhatsApp</p>
                <a href={`https://wa.me/${order.buyer_phone.replace(/\D/g, "")}`}
                  className="font-bold text-primary flex items-center gap-1">
                  <Phone className="h-3 w-3" /> {order.buyer_phone}
                </a>
              </div>
              <div>
                <p className="text-foreground/50 font-bold">Alamat</p>
                <p className="font-medium text-foreground/80 leading-relaxed">{order.address}</p>
              </div>
              {order.notes && (
                <div>
                  <p className="text-foreground/50 font-bold">Catatan</p>
                  <p className="font-medium text-foreground/80">{order.notes}</p>
                </div>
              )}
              {order.courier_name && (
                <div>
                  <p className="text-foreground/50 font-bold">Kurir</p>
                  <p className="font-black">{order.courier_name}</p>
                </div>
              )}
            </div>
          </div>
        </div>
      </main>

      {/* Modal Struk */}
      {showReceipt && (
        <OrderReceiptModal
          order={order}
          onClose={() => setShowReceipt(false)}
        />
      )}
    </>
  );
}
