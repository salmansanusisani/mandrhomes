import "server-only";
import { createHmac, randomInt, timingSafeEqual } from "crypto";
import { jwtVerify } from "jose/jwt/verify";
import { SignJWT } from "jose/jwt/sign";
import { prisma } from "./db";
import { sendTwoFactorCodeEmail } from "./email";

export const TWO_FACTOR_COOKIE = "mr_2fa_pending";
export const TWO_FACTOR_MAX_AGE = 60 * 10;
export const TWO_FACTOR_CODE_TTL_MS = 10 * 60 * 1000;
export const TWO_FACTOR_RESEND_COOLDOWN_MS = 60 * 1000;
export const TWO_FACTOR_MAX_ATTEMPTS = 5;

function secret() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not configured");
  return new TextEncoder().encode(value);
}

function codeKey() {
  const value = process.env.AUTH_SECRET;
  if (!value) throw new Error("AUTH_SECRET is not configured");
  return value;
}

export function generateTwoFactorCode() {
  return randomInt(0, 1_000_000).toString().padStart(6, "0");
}

export function hashTwoFactorCode(code: string) {
  return createHmac("sha256", codeKey()).update(code).digest("hex");
}

export function verifyTwoFactorCode(code: string, expectedHash: string) {
  const expected = Buffer.from(expectedHash, "hex");
  const actual = Buffer.from(hashTwoFactorCode(code), "hex");
  if (expected.length !== actual.length) return false;
  return timingSafeEqual(expected, actual);
}

export async function signTwoFactorToken(userId: string) {
  return new SignJWT({ purpose: "two_factor" })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(userId)
    .setIssuedAt()
    .setIssuer("shopwave")
    .setAudience("shopwave-2fa")
    .setExpirationTime(`${TWO_FACTOR_MAX_AGE}s`)
    .sign(secret());
}

export async function verifyTwoFactorToken(token: string) {
  try {
    const { payload } = await jwtVerify(token, secret(), {
      issuer: "shopwave",
      audience: "shopwave-2fa",
    });
    if (!payload.sub || payload.purpose !== "two_factor") return null;
    return payload.sub;
  } catch {
    return null;
  }
}

export async function issueTwoFactorChallenge(user: { id: string; email: string; name: string }) {
  const code = generateTwoFactorCode();
  const now = new Date();
  await prisma.user.update({
    where: { id: user.id },
    data: {
      twoFactorCodeHash: hashTwoFactorCode(code),
      twoFactorCodeExpiresAt: new Date(now.getTime() + TWO_FACTOR_CODE_TTL_MS),
      twoFactorCodeAttempts: 0,
      twoFactorCodeSentAt: now,
    },
  });

  const sent = await sendTwoFactorCodeEmail(user, code);
  if (!sent) {
    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorCodeHash: null, twoFactorCodeExpiresAt: null, twoFactorCodeAttempts: 0 },
    });
    return null;
  }

  return signTwoFactorToken(user.id);
}
