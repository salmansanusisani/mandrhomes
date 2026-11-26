import "server-only";
import { createHmac, timingSafeEqual } from "crypto";
import { absoluteUrl } from "./utils";

const API_BASE = "https://api.paystack.co";
const WEBHOOK_TOLERANCE_SECONDS = 300;

function secretKey() {
  return process.env.PAYSTACK_SECRET_KEY ?? "";
}

export function paymentsAreMock() {
  if (process.env.PAYSTACK_MOCK !== "true") return false;
  return process.env.NODE_ENV !== "production";
}

export type InitializePaymentInput = {
  email: string;
  amountMinor: number;
  reference: string;
  metadata?: Record<string, unknown>;
};

export type InitializePaymentResult = {
  mock: boolean;
  authorizationUrl: string;
  reference: string;
  accessCode?: string;
};

export async function initializePayment(input: InitializePaymentInput): Promise<InitializePaymentResult> {
  if (paymentsAreMock()) {
    return {
      mock: true,
      authorizationUrl: `/checkout/mock?reference=${encodeURIComponent(input.reference)}`,
      reference: input.reference,
    };
  }

  const response = await fetch(`${API_BASE}/transaction/initialize`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${secretKey()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email: input.email,
      amount: input.amountMinor,
      reference: input.reference,
      callback_url: absoluteUrl("/checkout/callback"),
      metadata: input.metadata ?? {},
      channels: ["card", "bank", "ussd", "qr", "mobile_money", "bank_transfer"],
    }),
    cache: "no-store",
  });

  const json = (await response.json().catch(() => null)) as
    | { status?: boolean; message?: string; data?: { authorization_url: string; access_code: string; reference: string } }
    | null;

  if (!response.ok || !json?.status || !json.data) {
    throw new Error(json?.message || "Unable to start Paystack payment. Please try again.");
  }

  return {
    mock: false,
    authorizationUrl: json.data.authorization_url,
    accessCode: json.data.access_code,
    reference: json.data.reference,
  };
}

export type VerifyPaymentResult = {
  success: boolean;
  amountMinor: number | null;
  currency: string | null;
  reference: string;
  mock: boolean;
  metadata?: Record<string, unknown> | null;
};

export async function verifyPayment(reference: string): Promise<VerifyPaymentResult> {
  if (paymentsAreMock()) {
    return { success: true, amountMinor: null, currency: null, reference, mock: true };
  }

  const response = await fetch(`${API_BASE}/transaction/verify/${encodeURIComponent(reference)}`, {
    headers: { Authorization: `Bearer ${secretKey()}` },
    cache: "no-store",
  });
  const json = (await response.json().catch(() => null)) as
    | {
        status?: boolean;
        message?: string;
        data?: { status: string; amount: number; currency: string; reference: string; metadata?: Record<string, unknown> };
      }
    | null;

  if (!response.ok || !json?.status || !json.data) {
    return { success: false, amountMinor: null, currency: null, reference, mock: false };
  }

  const amountMinor = Number(json.data.amount);
  const currency = typeof json.data.currency === "string" ? json.data.currency : null;
  const returnedReference = typeof json.data.reference === "string" ? json.data.reference : reference;

  if (json.data.status === "success" && (!Number.isFinite(amountMinor) || amountMinor < 0 || !currency)) {
    return { success: false, amountMinor: null, currency: null, reference, mock: false };
  }

  if (returnedReference !== reference) {
    return { success: false, amountMinor: null, currency: null, reference, mock: false };
  }

  return {
    success: json.data.status === "success",
    amountMinor,
    currency,
    reference: returnedReference,
    mock: false,
    metadata: json.data.metadata ?? null,
  };
}

function signatureMatches(expected: Buffer, received: string) {
  if (!/^[0-9a-f]{128}$/.test(received)) return false;
  const receivedBuffer = Buffer.from(received, "hex");
  if (expected.length !== receivedBuffer.length) return false;
  return timingSafeEqual(expected, receivedBuffer);
}

function verifyPaystackSignature(rawBody: string, header: string | null, now: number) {
  const secret = process.env.PAYSTACK_WEBHOOK_SECRET ?? "";
  if (!secret || !header) return false;

  let timestamp: number | null = null;
  const signatures: string[] = [];
  for (const part of header.split(",")) {
    const separator = part.indexOf("=");
    if (separator === -1) continue;
    const key = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    if (key === "t") {
      if (timestamp !== null || !/^[0-9]+$/.test(value)) return false;
      timestamp = Number(value);
    } else if (key === "v1") {
      const colon = value.indexOf(":");
      if (colon !== -1) signatures.push(value.slice(colon + 1));
    }
  }

  if (timestamp === null || signatures.length === 0) return false;
  if (Math.abs(now - timestamp) > WEBHOOK_TOLERANCE_SECONDS) return false;

  const expected = createHmac("sha512", secret)
    .update(`${timestamp}.`)
    .update(Buffer.from(rawBody, "utf8"))
    .digest();
  return signatures.some((signature) => signatureMatches(expected, signature));
}

export function verifyWebhookSignature(
  rawBody: string,
  signature: string | null,
  paystackSignature: string | null,
  now = Math.floor(Date.now() / 1000),
) {
  const key = secretKey();
  const body = Buffer.from(rawBody, "utf8");
  if (key && signature) {
    const expected = createHmac("sha512", key).update(body).digest();
    if (signatureMatches(expected, signature)) return true;
  }
  return verifyPaystackSignature(rawBody, paystackSignature, now);
}
