"use server";

import { createHash, randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import {
  clearSessionCookie,
  getClientIp,
  hashPassword,
  safeNextPath,
  setSessionCookie,
  verifyPassword,
} from "@/lib/auth";
import { adoptCartOnLogin } from "@/lib/cart";
import { rateLimit } from "@/lib/rate-limit";
import { forgotPasswordSchema, fieldErrors, loginSchema, registerSchema, resetPasswordSchema } from "@/lib/validation";
import type { ActionState } from "@/lib/types";
import { absoluteUrl } from "@/lib/utils";
import {
  TWO_FACTOR_COOKIE,
  TWO_FACTOR_MAX_AGE,
  TWO_FACTOR_MAX_ATTEMPTS,
  TWO_FACTOR_RESEND_COOLDOWN_MS,
  issueTwoFactorChallenge,
  verifyTwoFactorCode,
  verifyTwoFactorToken,
} from "@/lib/two-factor";

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

const DUMMY_PASSWORD_HASH = "$2b$12$jvfXlYRV3ycVq8uTCwkM1.s1xA0jnMDVDESU/6yMbdKdG7gwoxA8i";

export async function registerAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const limit = rateLimit(`register:${ip}`, 5, 60_000);
  if (!limit.success) return { ok: false, message: "Too many attempts. Please try again in a minute." };

  const parsed = registerSchema.safeParse({
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  });
  if (!parsed.success) return { ok: false, message: "Please check the form.", errors: fieldErrors(parsed.error) };

  const existing = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (existing) {
    return { ok: false, message: "An account with this email already exists.", errors: { email: "Email already registered" } };
  }

  const user = await prisma.user.create({
    data: {
      name: parsed.data.name,
      email: parsed.data.email,
      passwordHash: await hashPassword(parsed.data.password),
    },
  });

  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name,
    role: "CUSTOMER",
    sessionVersion: user.sessionVersion,
  });
  await adoptCartOnLogin({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: "CUSTOMER",
    createdAt: user.createdAt,
  });

  const { sendWelcomeEmail } = await import("@/lib/email");
  await sendWelcomeEmail(user).catch(() => undefined);

  revalidatePath("/", "layout");
  const next = safeNextPath(formData.get("next"), "/account");
  redirect(next);
}

export async function loginAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const emailValue = String(formData.get("email") ?? "").toLowerCase();
  const limit = rateLimit(`login:${ip}:${emailValue}`, 8, 5 * 60_000);
  if (!limit.success) return { ok: false, message: "Too many sign-in attempts. Try again in a few minutes." };

  const ipLimit = rateLimit(`login:ip:${ip}`, 25, 5 * 60_000);
  if (!ipLimit.success) return { ok: false, message: "Too many sign-in attempts. Try again in a few minutes." };

  const parsed = loginSchema.safeParse({ email: formData.get("email"), password: formData.get("password") });
  if (!parsed.success) return { ok: false, message: "Enter your email and password.", errors: fieldErrors(parsed.error) };

  const emailLimit = rateLimit(`login:email:${parsed.data.email}`, 20, 15 * 60_000);
  if (!emailLimit.success) return { ok: false, message: "Too many sign-in attempts for this email. Try again later." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  const passwordValid = user
    ? await verifyPassword(parsed.data.password, user.passwordHash)
    : await verifyPassword(parsed.data.password, DUMMY_PASSWORD_HASH);
  if (!user || !passwordValid) {
    return { ok: false, message: "Incorrect email or password." };
  }

  const next = safeNextPath(formData.get("next"), user.role === "ADMIN" ? "/admin" : "/account");

  if (user.twoFactorEnabled) {
    const pendingToken = await issueTwoFactorChallenge({ id: user.id, email: user.email, name: user.name });
    if (!pendingToken) {
      return { ok: false, message: "We could not send your verification code. Please try again." };
    }
    const store = await cookies();
    store.set(TWO_FACTOR_COOKIE, pendingToken, {
      httpOnly: true,
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: TWO_FACTOR_MAX_AGE,
    });
    redirect(`/login/2fa?next=${encodeURIComponent(next)}`);
  }

  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    sessionVersion: user.sessionVersion,
  });
  await adoptCartOnLogin({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  });

  revalidatePath("/", "layout");
  redirect(next);
}

export async function verifyTwoFactorAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const limit = rateLimit(`2fa:verify:${ip}`, 12, 10 * 60_000);
  if (!limit.success) return { ok: false, message: "Too many attempts. Please try again later." };

  const code = String(formData.get("code") ?? "").replace(/\s+/g, "");
  if (!/^\d{6}$/.test(code)) return { ok: false, message: "Enter the 6-digit code from your email." };

  const store = await cookies();
  const pendingToken = store.get(TWO_FACTOR_COOKIE)?.value;
  if (!pendingToken) return { ok: false, message: "Your sign-in session expired. Please sign in again." };

  const userId = await verifyTwoFactorToken(pendingToken);
  if (!userId) return { ok: false, message: "Your sign-in session expired. Please sign in again." };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      id: true,
      email: true,
      name: true,
      phone: true,
      role: true,
      sessionVersion: true,
      createdAt: true,
      twoFactorEnabled: true,
      twoFactorCodeHash: true,
      twoFactorCodeExpiresAt: true,
      twoFactorCodeAttempts: true,
    },
  });
  if (!user || !user.twoFactorEnabled || !user.twoFactorCodeHash || !user.twoFactorCodeExpiresAt) {
    return { ok: false, message: "Two-factor authentication is not available for this session. Please sign in again." };
  }

  if (user.twoFactorCodeExpiresAt < new Date()) {
    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorCodeHash: null, twoFactorCodeExpiresAt: null, twoFactorCodeAttempts: 0 },
    });
    store.delete(TWO_FACTOR_COOKIE);
    return { ok: false, message: "That code has expired. Please sign in again." };
  }

  if (user.twoFactorCodeAttempts >= TWO_FACTOR_MAX_ATTEMPTS) {
    await prisma.user.update({
      where: { id: user.id },
      data: { twoFactorCodeHash: null, twoFactorCodeExpiresAt: null, twoFactorCodeAttempts: 0 },
    });
    store.delete(TWO_FACTOR_COOKIE);
    return { ok: false, message: "Too many incorrect codes. Please sign in again." };
  }

  if (!verifyTwoFactorCode(code, user.twoFactorCodeHash)) {
    const attempts = user.twoFactorCodeAttempts + 1;
    if (attempts >= TWO_FACTOR_MAX_ATTEMPTS) {
      await prisma.user.update({
        where: { id: user.id },
        data: { twoFactorCodeHash: null, twoFactorCodeExpiresAt: null, twoFactorCodeAttempts: 0 },
      });
      store.delete(TWO_FACTOR_COOKIE);
      return { ok: false, message: "Too many incorrect codes. Please sign in again." };
    }
    await prisma.user.update({ where: { id: user.id }, data: { twoFactorCodeAttempts: attempts } });
    return { ok: false, message: `Incorrect code. ${TWO_FACTOR_MAX_ATTEMPTS - attempts} attempts remaining.` };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { twoFactorCodeHash: null, twoFactorCodeExpiresAt: null, twoFactorCodeAttempts: 0, twoFactorCodeSentAt: null },
  });
  store.delete(TWO_FACTOR_COOKIE);

  await setSessionCookie({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
    sessionVersion: user.sessionVersion,
  });
  await adoptCartOnLogin({
    id: user.id,
    email: user.email,
    name: user.name,
    phone: user.phone,
    role: user.role,
    createdAt: user.createdAt,
  });

  revalidatePath("/", "layout");
  redirect(safeNextPath(formData.get("next"), user.role === "ADMIN" ? "/admin" : "/account"));
}

export async function resendTwoFactorAction(): Promise<ActionState> {
  const ip = await getClientIp();
  const limit = rateLimit(`2fa:resend:${ip}`, 5, 10 * 60_000);
  if (!limit.success) return { ok: false, message: "Too many requests. Please try again later." };

  const store = await cookies();
  const pendingToken = store.get(TWO_FACTOR_COOKIE)?.value;
  if (!pendingToken) return { ok: false, message: "Your sign-in session expired. Please sign in again." };

  const userId = await verifyTwoFactorToken(pendingToken);
  if (!userId) return { ok: false, message: "Your sign-in session expired. Please sign in again." };

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { id: true, email: true, name: true, twoFactorEnabled: true, twoFactorCodeSentAt: true },
  });
  if (!user || !user.twoFactorEnabled) {
    return { ok: false, message: "Two-factor authentication is not available for this session. Please sign in again." };
  }

  if (user.twoFactorCodeSentAt && Date.now() - user.twoFactorCodeSentAt.getTime() < TWO_FACTOR_RESEND_COOLDOWN_MS) {
    return { ok: false, message: "Please wait a minute before requesting another code." };
  }

  const nextToken = await issueTwoFactorChallenge({ id: user.id, email: user.email, name: user.name });
  if (!nextToken) return { ok: false, message: "We could not send another code. Please try again." };

  store.set(TWO_FACTOR_COOKIE, nextToken, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: TWO_FACTOR_MAX_AGE,
  });
  return { ok: true, message: "A new verification code has been sent." };
}

export async function logoutAction() {
  await clearSessionCookie();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function requestPasswordResetAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const limit = rateLimit(`forgot:${ip}`, 5, 15 * 60_000);
  if (!limit.success) return { ok: false, message: "Too many requests. Please try again later." };

  const parsed = forgotPasswordSchema.safeParse({ email: formData.get("email") });
  if (!parsed.success) return { ok: false, message: "Enter a valid email address.", errors: fieldErrors(parsed.error) };

  const emailLimit = rateLimit(`forgot:email:${parsed.data.email}`, 3, 60 * 60_000);
  if (!emailLimit.success) return { ok: false, message: "Too many reset requests. Please try again later." };

  const user = await prisma.user.findUnique({ where: { email: parsed.data.email } });
  if (user) {
    const token = randomBytes(32).toString("hex");
    await prisma.passwordResetToken.deleteMany({ where: { userId: user.id, usedAt: null } });
    await prisma.passwordResetToken.create({
      data: {
        userId: user.id,
        tokenHash: hashToken(token),
        expiresAt: new Date(Date.now() + 60 * 60 * 1000),
      },
    });
    const { sendPasswordResetEmail } = await import("@/lib/email");
    await sendPasswordResetEmail(user, absoluteUrl(`/reset-password?token=${token}`)).catch(() => undefined);
  }

  return {
    ok: true,
    message: "If an account exists for that email, a reset link is on its way.",
  };
}

export async function resetPasswordAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  const ip = await getClientIp();
  const limit = rateLimit(`reset:${ip}`, 8, 15 * 60_000);
  if (!limit.success) return { ok: false, message: "Too many attempts. Please try again later." };

  const parsed = resetPasswordSchema.safeParse({
    token: formData.get("token"),
    password: formData.get("password"),
    confirmPassword: formData.get("confirmPassword"),
  });
  if (!parsed.success) return { ok: false, message: "Please check the form.", errors: fieldErrors(parsed.error) };

  const record = await prisma.passwordResetToken.findUnique({
    where: { tokenHash: hashToken(parsed.data.token) },
  });
  if (!record || record.usedAt || record.expiresAt < new Date()) {
    return { ok: false, message: "This reset link is invalid or has expired." };
  }

  const passwordHash = await hashPassword(parsed.data.password);
  const consumed = await prisma.$transaction(async (tx) => {
    const claim = await tx.passwordResetToken.updateMany({
      where: { id: record.id, usedAt: null, expiresAt: { gt: new Date() } },
      data: { usedAt: new Date() },
    });
    if (claim.count !== 1) return false;

    await tx.user.update({
      where: { id: record.userId },
      data: {
        passwordHash,
        sessionVersion: { increment: 1 },
        twoFactorCodeHash: null,
        twoFactorCodeExpiresAt: null,
        twoFactorCodeAttempts: 0,
      },
    });
    await tx.passwordResetToken.deleteMany({ where: { userId: record.userId, id: { not: record.id } } });
    return true;
  });

  if (!consumed) {
    return { ok: false, message: "This reset link is invalid or has expired." };
  }

  redirect("/login?reset=1");
}
