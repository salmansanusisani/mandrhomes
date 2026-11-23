import "server-only";
import { cookies } from "next/headers";
import { jwtVerify } from "jose/jwt/verify";
import { SignJWT } from "jose/jwt/sign";

export const ORDER_ACCESS_COOKIE = "mr_order_access";
export const ORDER_ACCESS_MAX_AGE = 60 * 60 * 24;

export type OrderAccessPayload = {
  orderId: string;
  number: string;
};

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(value);
}

export async function signOrderAccessToken(order: { id: string; number: string }) {
  return new SignJWT({ purpose: "order_access", number: order.number })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(order.id)
    .setIssuedAt()
    .setIssuer("shopwave")
    .setAudience("shopwave-order-access")
    .setExpirationTime(`${ORDER_ACCESS_MAX_AGE}s`)
    .sign(secret());
}

export async function verifyOrderAccessToken(token: string): Promise<OrderAccessPayload | null> {
  try {
    const { payload } = await jwtVerify(token, secret(), {
      issuer: "shopwave",
      audience: "shopwave-order-access",
    });
    if (!payload.sub || payload.purpose !== "order_access" || typeof payload.number !== "string") return null;
    return { orderId: payload.sub, number: payload.number };
  } catch {
    return null;
  }
}

export async function setOrderAccessCookie(order: { id: string; number: string }) {
  const token = await signOrderAccessToken(order);
  const store = await cookies();
  store.set(ORDER_ACCESS_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: ORDER_ACCESS_MAX_AGE,
  });
}
