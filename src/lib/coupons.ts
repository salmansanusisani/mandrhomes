import "server-only";
import type { Coupon } from "@prisma/client";

export type CouponStatus = "ACTIVE" | "USED" | "EXPIRED" | "SCHEDULED" | "INACTIVE";

export function getCouponStatus(coupon: Pick<Coupon, "isActive" | "startsAt" | "expiresAt" | "maxUses" | "usageCount">, now = new Date()): CouponStatus {
  if (!coupon.isActive) return "INACTIVE";
  if (coupon.startsAt && coupon.startsAt > now) return "SCHEDULED";
  if (coupon.expiresAt && coupon.expiresAt < now) return "EXPIRED";
  if (coupon.maxUses !== null && coupon.usageCount >= coupon.maxUses) return "USED";
  return "ACTIVE";
}

export function couponDiscountMinor(coupon: Pick<Coupon, "type" | "value">, subtotal: number) {
  if (subtotal <= 0 || coupon.value <= 0) return 0;
  const raw = coupon.type === "PERCENT" ? Math.round((subtotal * Math.min(coupon.value, 100)) / 100) : coupon.value;
  return Math.max(0, Math.min(subtotal, raw));
}

export function validateCoupon(
  coupon: Coupon,
  subtotal: number,
  now = new Date(),
): { ok: true; discount: number } | { ok: false; reason: string } {
  const status = getCouponStatus(coupon, now);
  if (status === "INACTIVE") return { ok: false, reason: "This coupon is no longer active." };
  if (status === "SCHEDULED") return { ok: false, reason: "This coupon is not available yet." };
  if (status === "EXPIRED") return { ok: false, reason: "This coupon has expired." };
  if (status === "USED") return { ok: false, reason: "This coupon has already been used." };
  if (subtotal < coupon.minSubtotal) return { ok: false, reason: `This coupon requires a minimum spend of ₦${(coupon.minSubtotal / 100).toFixed(0)}.` };

  const discount = couponDiscountMinor(coupon, subtotal);
  if (discount <= 0) return { ok: false, reason: "This coupon could not be applied." };
  return { ok: true, discount };
}
