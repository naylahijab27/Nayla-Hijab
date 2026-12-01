/**
 * lib/orders.ts
 * Type definitions dan utility functions untuk sistem pemesanan Nayla Hijab.
 */

export type OrderStatus =
  | "pending"     // Menunggu Konfirmasi
  | "confirmed"   // Pesanan Dikonfirmasi
  | "packing"     // Sedang Dikemas
  | "shipping"    // Sedang Diantar
  | "delivered"   // Pesanan Sampai
  | "completed"   // Selesai
  | "cancelled";  // Dibatalkan

export type PaymentMethod = "cod" | "transfer" | "qris";

export interface OrderItem {
  id: string;
  order_id: string;
  item_id: string | null;
  outfit_id: string | null;
  item_name: string;
  item_brand: string;
  variant_name: string;
  image_url: string;
  price: number;
  quantity: number;
  subtotal: number;
}

export interface Order {
  id: string;
  order_number: string;
  user_id: string | null;
  buyer_name: string;
  buyer_phone: string;
  buyer_email: string;
  address: string;
  payment_method: PaymentMethod;
  subtotal: number;
  shipping_fee: number;
  total: number;
  status: OrderStatus;
  cancel_reason: string;
  notes: string;
  courier_name: string;
  tracking_active: boolean;
  created_at: string;
  updated_at: string;
  order_items?: OrderItem[];
}

export interface OrderStatusHistory {
  id: string;
  order_id: string;
  status: OrderStatus;
  note: string;
  changed_by: string;
  created_at: string;
}

export interface CourierLocation {
  id: string;
  order_id: string | null;
  lat: number | null;
  lng: number | null;
  accuracy: number | null;
  speed: number | null;
  courier_name: string;
  notes: string;
  is_active: boolean;
  updated_at: string;
}

export interface CourierRating {
  id: string;
  order_id: string;
  user_id: string | null;
  rating: number;
  review: string;
  courier_name: string;
  created_at: string;
}

export interface ProductVariant {
  id: string;
  item_id: string;
  name: string;
  color_hex: string;
  stock: number;
  created_at: string;
}

// Label status yang ditampilkan ke user
export const STATUS_LABELS: Record<OrderStatus, string> = {
  pending:    "Menunggu Konfirmasi",
  confirmed:  "Pesanan Dikonfirmasi",
  packing:    "Sedang Dikemas",
  shipping:   "Sedang Diantar",
  delivered:  "Pesanan Sampai",
  completed:  "Selesai",
  cancelled:  "Dibatalkan",
};

// Pesan notifikasi otomatis per status
export const STATUS_MESSAGES: Record<OrderStatus, string> = {
  pending:   "Pesanan kamu sudah masuk! Mohon tunggu konfirmasi dari Admin Nayla Hijab.",
  confirmed: "Pesanan kamu sudah dikonfirmasi oleh Admin Nayla Hijab.",
  packing:   "Yeay! Pesanan kamu sedang kami siapkan dan dikemas dengan rapi.",
  shipping:  "Pesanan kamu sedang dalam perjalanan. Kurir kami sedang mengantarkan pesanan ke alamat tujuan.",
  delivered: "Pesanan kamu sudah sampai di lokasi tujuan. Terima kasih sudah berbelanja di Nayla Hijab!",
  completed: "Pesanan selesai. Terima kasih sudah memberikan rating! 🌟",
  cancelled: "Pesanan kamu telah dibatalkan. Hubungi admin untuk informasi lebih lanjut.",
};

// Emoji ikon per status
export const STATUS_ICONS: Record<OrderStatus, string> = {
  pending:   "⏳",
  confirmed: "✅",
  packing:   "📦",
  shipping:  "🚚",
  delivered: "📍",
  completed: "🌟",
  cancelled: "❌",
};

// Urutan alur status (untuk timeline)
export const STATUS_FLOW: OrderStatus[] = [
  "pending",
  "confirmed",
  "packing",
  "shipping",
  "delivered",
  "completed",
];

export const PAYMENT_LABELS: Record<PaymentMethod, string> = {
  cod:      "Bayar di Tempat (COD)",
  transfer: "Transfer Bank",
  qris:     "QRIS",
};

export function getStatusIndex(status: OrderStatus): number {
  const idx = STATUS_FLOW.indexOf(status);
  return idx === -1 ? 0 : idx;
}

export function formatCurrency(amount: number): string {
  return `Rp ${amount.toLocaleString("id-ID")}`;
}

export function formatOrderDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}
