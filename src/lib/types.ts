export type ActionState = {
  ok: boolean;
  message?: string;
  errors?: Record<string, string>;
} | null;

export type CheckoutState = ActionState;

export type CouponState = {
  ok: boolean;
  message?: string;
  code?: string;
  discount?: number;
} | null;
