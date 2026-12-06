"use client";

import { useEffect, useState } from "react";

export interface DiscountConfig {
  active: boolean;
  name: string;
  percent: number;
  targetProductIds?: string[];
}

export function isDiscountApplicable(discount: DiscountConfig, productId?: string): boolean {
  if (!discount.active || discount.percent <= 0) return false;
  if (!discount.targetProductIds || discount.targetProductIds.length === 0) return true;
  return Boolean(productId && discount.targetProductIds.includes(productId));
}

export function applyDiscount(price: number, discount: DiscountConfig, productId?: string): number {
  if (!isDiscountApplicable(discount, productId)) return price;
  return Math.max(0, Math.round(price * (1 - discount.percent / 100)));
}

export function useActiveDiscount() {
  const [discount, setDiscount] = useState<DiscountConfig>({
    active: false,
    name: "",
    percent: 0,
  });

  useEffect(() => {
    let cancelled = false;
    fetch("/api/admin/discount", { cache: "no-store" })
      .then((r) => r.json())
      .then((data) => {
        if (!cancelled && data) {
          setDiscount({
            active: Boolean(data.active),
            name: typeof data.name === "string" ? data.name : "",
            percent: typeof data.percent === "number" ? data.percent : 0,
            targetProductIds: Array.isArray(data.targetProductIds) ? data.targetProductIds : [],
          });
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  return discount;
}
