import { useState, useEffect, useCallback } from "react";

export const DEFAULT_SHIPPING_FEE = 10000;
export const MIN_SHIPPING_FEE = 10000;
export const SHIPPING_STORAGE_KEY = "nayla_shipping_fee";
export const SHIPPING_UPDATED_EVENT = "nayla_shipping_updated";

/**
 * Mendapatkan biaya ongkir saat ini dari localStorage (default Rp 10.000)
 */
export function getShippingFee(): number {
  if (typeof window === "undefined") return DEFAULT_SHIPPING_FEE;
  try {
    const saved = localStorage.getItem(SHIPPING_STORAGE_KEY);
    if (saved) {
      const parsed = parseInt(saved, 10);
      if (!isNaN(parsed) && parsed >= MIN_SHIPPING_FEE) {
        return parsed;
      }
    }
  } catch (e) {
    console.error("Gagal membaca ongkir:", e);
  }
  return DEFAULT_SHIPPING_FEE;
}

/**
 * Menyimpan biaya ongkir baru oleh admin (minimal Rp 10.000)
 */
export function setShippingFee(fee: number): number {
  const validatedFee = Math.max(fee, MIN_SHIPPING_FEE);
  if (typeof window !== "undefined") {
    try {
      localStorage.setItem(SHIPPING_STORAGE_KEY, validatedFee.toString());
      // Broadcast ke seluruh tab / komponen
      window.dispatchEvent(new CustomEvent(SHIPPING_UPDATED_EVENT, { detail: validatedFee }));
    } catch (e) {
      console.error("Gagal menyimpan ongkir:", e);
    }
  }
  return validatedFee;
}

/**
 * Hook React untuk auto-sync ongkir di seluruh komponen dengan fetch server aktif
 */
export function useShippingFee() {
  const [fee, setFee] = useState<number>(() => getShippingFee());
  const [mounted, setMounted] = useState(false);

  const syncFromServer = useCallback(() => {
    fetch(`/api/admin/shipping?t=${Date.now()}`, { cache: "no-store" })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.shippingFee && data.shippingFee >= MIN_SHIPPING_FEE) {
          setFee(data.shippingFee);
          if (typeof window !== "undefined") {
            localStorage.setItem(SHIPPING_STORAGE_KEY, data.shippingFee.toString());
          }
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    // 1. Baca local awal
    setFee(getShippingFee());
    setMounted(true);

    // 2. Fetch server terbaru
    syncFromServer();

    // 3. Listener perubahan lokal
    const handleUpdate = (e: any) => {
      if (e?.detail && typeof e.detail === "number") {
        setFee(e.detail);
      } else {
        setFee(getShippingFee());
      }
    };

    window.addEventListener(SHIPPING_UPDATED_EVENT, handleUpdate);
    window.addEventListener("storage", handleUpdate);
    window.addEventListener("focus", syncFromServer);

    return () => {
      window.removeEventListener(SHIPPING_UPDATED_EVENT, handleUpdate);
      window.removeEventListener("storage", handleUpdate);
      window.removeEventListener("focus", syncFromServer);
    };
  }, [syncFromServer]);

  return { shippingFee: fee, isLoaded: mounted, minFee: MIN_SHIPPING_FEE, refetch: syncFromServer };
}
