import "server-only";
import nodemailer from "nodemailer";
import type { Prisma } from "@prisma/client";
import { EmailType } from "@prisma/client";
import { prisma } from "./db";
import { getSettings, type StoreSettings } from "./settings";
import { absoluteUrl, formatMoney } from "./utils";

type OrderWithItems = Prisma.OrderGetPayload<{ include: { items: true } }>;
type CartWithProducts = Prisma.CartGetPayload<{
  include: { items: { include: { product: { include: { images: true } } } } };
}>;

let transporter: ReturnType<typeof nodemailer.createTransport> | null = null;

type EmailDelivery = {
  from: string;
  to: string;
  subject: string;
  html: string;
  replyTo?: string;
};

function getHttpProvider() {
  if (process.env.RESEND_API_KEY?.trim()) return "resend" as const;
  if (process.env.BREVO_API_KEY?.trim()) return "brevo" as const;
  return null;
}

function getTransporter() {
  if (!process.env.SMTP_HOST) return null;
  if (!transporter) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT ?? 587),
      secure: process.env.SMTP_SECURE === "true",
      requireTLS: process.env.SMTP_SECURE !== "true",
      connectionTimeout: 12_000,
      greetingTimeout: 12_000,
      socketTimeout: 20_000,
      auth:
        process.env.SMTP_USER && process.env.SMTP_PASS
          ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
          : undefined,
    });
  }
  return transporter;
}

function parseSender(value: string) {
  const match = value.match(/^(.*)<([^>]+)>$/);
  if (match) {
    const name = match[1].trim().replace(/^"|"$/g, "");
    return { name: name || "M&R Homes", email: match[2].trim() };
  }
  return { name: "M&R Homes", email: value.trim() };
}

function parseRecipients(value: string) {
  return value.split(/[,;]+/).map((email) => email.trim()).filter(Boolean);
}

async function responseError(response: Response) {
  const text = await response.text().catch(() => "");
  try {
    const body = JSON.parse(text) as { message?: unknown; error?: unknown };
    const message = typeof body.message === "string" ? body.message : typeof body.error === "string" ? body.error : text;
    return `${response.status} ${message.slice(0, 300)}`;
  } catch {
    return `${response.status} ${text.slice(0, 300) || response.statusText}`;
  }
}

async function sendViaResend({ from, to, subject, html, replyTo }: EmailDelivery) {
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${process.env.RESEND_API_KEY?.trim()}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      from,
      to: parseRecipients(to),
      subject,
      html,
      ...(replyTo ? { reply_to: replyTo } : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Resend ${await responseError(response)}`);
}

async function sendViaBrevo({ from, to, subject, html, replyTo }: EmailDelivery) {
  const sender = parseSender(from);
  const response = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: {
      "api-key": process.env.BREVO_API_KEY?.trim() ?? "",
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({
      sender,
      to: parseRecipients(to).map((email) => ({ email })),
      subject,
      htmlContent: html,
      ...(replyTo ? { replyTo: { email: parseSender(replyTo).email } } : {}),
    }),
    signal: AbortSignal.timeout(15_000),
  });
  if (!response.ok) throw new Error(`Brevo ${await responseError(response)}`);
}

export function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

type SendEmailInput = {
  to: string;
  subject: string;
  html: string;
  type: EmailType;
  userId?: string | null;
  orderId?: string | null;
};

export async function sendEmail({ to, subject, html, type, userId, orderId }: SendEmailInput) {
  try {
    const from = process.env.MAIL_FROM ?? "M&R Homes <contact@mandrhomes.com>";
    const replyTo = process.env.SUPPORT_EMAIL?.trim() || undefined;
    const provider = getHttpProvider();

    if (provider) {
      const message = { from, to, subject, html, replyTo };
      if (provider === "resend") {
        await sendViaResend(message);
      } else {
        await sendViaBrevo(message);
      }
    } else {
      const transport = getTransporter();
      if (transport) {
        await transport.sendMail({ from, to, subject, html, replyTo });
      } else if (process.env.NODE_ENV === "production") {
        throw new Error("Email delivery is not configured. Set RESEND_API_KEY, BREVO_API_KEY or SMTP_HOST.");
      } else {
        console.info(`[email:dev] "${subject}" -> ${to} (set SMTP_HOST to send for real)`);
      }
    }
    await prisma.emailLog.create({
      data: { to, subject, type, status: "SENT", userId: userId ?? null, orderId: orderId ?? null },
    });
    return true;
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unknown email error";
    console.error(`[email] Failed to send "${subject}" to ${to}: ${message}`);
    try {
      await prisma.emailLog.create({
        data: { to, subject, type, status: "FAILED", error: message, userId: userId ?? null, orderId: orderId ?? null },
      });
    } catch {
      // ignore logging failure
    }
    return false;
  }
}

function layout(settings: StoreSettings, title: string, body: string, preview?: string) {
  return `<!doctype html>
<html>
  <head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>
  <body style="margin:0;padding:0;background:#f7f5f0;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#101734;">
    ${preview ? `<span style="display:none;opacity:0;color:transparent;height:0;width:0;overflow:hidden">${escapeHtml(preview)}</span>` : ""}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f7f5f0;padding:32px 12px;">
      <tr><td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e6e2d8;">
          <tr><td style="background:#0a1130;padding:0;">
            <a href="${absoluteUrl("/")}" style="display:block;text-decoration:none;">
              <img src="${absoluteUrl("/brand/mr-email-header.png")}" alt="${escapeHtml(settings.storeName)}" width="600" height="186" style="display:block;width:100%;max-width:600px;height:auto;border:0;outline:none;text-decoration:none;">
            </a>
          </td></tr>
          <tr><td style="padding:34px 32px 10px;">
            <h1 style="margin:0 0 18px;font-family:'Iowan Old Style','Palatino Linotype',Palatino,'Book Antiqua',Georgia,serif;font-size:26px;line-height:1.22;letter-spacing:-0.02em;color:#101734;">${escapeHtml(title)}</h1>
            ${body}
          </td></tr>
          <tr><td style="padding:22px 32px 32px;border-top:1px solid #e6e2d8;background:#fbfaf7;color:#697086;font-size:12px;line-height:1.7;">
            <p style="margin:0 0 6px;">Need help? Reply to this email or contact <a href="mailto:${escapeHtml(settings.supportEmail)}" style="color:#475597;text-decoration:none;">${escapeHtml(settings.supportEmail)}</a>.</p>
            <p style="margin:0;">${escapeHtml(settings.storeName)} · ${escapeHtml(settings.address)} · ${escapeHtml(settings.address2)}</p>
            <p style="margin:12px 0 0;"><a href="${absoluteUrl("/")}" style="color:#475597;text-decoration:none;font-weight:600;">Visit ${escapeHtml(settings.storeName)}</a></p>
          </td></tr>
        </table>
      </td></tr>
    </table>
  </body>
</html>`;
}

function button(href: string, label: string) {
  return `<a href="${href}" style="display:inline-block;background:#475597;color:#ffffff;text-decoration:none;font-weight:600;font-size:14px;padding:13px 26px;border-radius:999px;">${escapeHtml(label)}</a>`;
}

function paragraphs(text: string) {
  return text
    .split(/\n{2,}/)
    .map((p) => `<p style="margin:0 0 14px;line-height:1.65;color:#3a4055;">${escapeHtml(p).replace(/\n/g, "<br>")}</p>`)
    .join("");
}

function money(amount: number, settings: StoreSettings) {
  return formatMoney(amount, settings.currency);
}

function addressBlock(address: unknown) {
  const data = (address ?? {}) as Record<string, string | undefined>;
  const parts = [
    data.fullName,
    data.line1,
    data.line2,
    [data.city, data.state].filter(Boolean).join(", "),
    data.postalCode,
    data.country,
    data.phone,
  ].filter(Boolean);
  return escapeHtml(parts.join("<br>")).replace(/&lt;br&gt;/g, "<br>");
}

export async function sendWelcomeEmail(user: { id: string; email: string; name: string }) {
  const settings = await getSettings();
  const body = `
    ${paragraphs(`Hi ${user.name},\n\nWelcome to ${settings.storeName}. Your account is ready — save your favourites, track orders and check out faster.`)}
    <p style="margin:24px 0;">${button(absoluteUrl("/products"), "Start shopping")}</p>
  `;
  return sendEmail({
    to: user.email,
    subject: `Welcome to ${settings.storeName}`,
    html: layout(settings, `Welcome, ${user.name}`, body, `Your ${settings.storeName} account is ready.`),
    type: EmailType.WELCOME,
    userId: user.id,
  });
}

export async function sendOrderConfirmationEmail(order: OrderWithItems) {
  const settings = await getSettings();
  const rows = order.items
    .map(
      (item) => `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e6e2d8;color:#3a4055;">${escapeHtml(item.name)} × ${item.quantity}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e6e2d8;text-align:right;color:#101734;font-weight:600;">${money(item.price * item.quantity, settings)}</td>
      </tr>`,
    )
    .join("");

  const body = `
    ${paragraphs(`Hi ${order.customerName},\n\nThank you for your order. We have received your payment and will start preparing it shortly.`)}
    <p style="margin:0 0 6px;color:#697086;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Order ${escapeHtml(order.number)}</p>
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:12px 0 20px;">${rows}
      <tr><td style="padding:10px 0;color:#697086;">Subtotal</td><td style="padding:10px 0;text-align:right;">${money(order.subtotal, settings)}</td></tr>
      ${order.discount > 0 ? `<tr><td style="padding:4px 0;color:#047857;">Coupon ${escapeHtml(order.couponCode ?? "")}</td><td style="padding:4px 0;text-align:right;color:#047857;">−${money(order.discount, settings)}</td></tr>` : ""}
      <tr><td style="padding:4px 0;color:#697086;">Shipping</td><td style="padding:4px 0;text-align:right;">${order.shipping === 0 ? "Free" : money(order.shipping, settings)}</td></tr>
      ${order.tax > 0 ? `<tr><td style="padding:4px 0;color:#697086;">Tax</td><td style="padding:4px 0;text-align:right;">${money(order.tax, settings)}</td></tr>` : ""}
      <tr><td style="padding:12px 0 0;font-weight:700;border-top:1px solid #e6e2d8;">Total</td><td style="padding:12px 0 0;text-align:right;font-weight:700;border-top:1px solid #e6e2d8;">${money(order.total, settings)}</td></tr>
    </table>
    <h2 style="font-size:15px;margin:24px 0 8px;">Delivery address</h2>
    <p style="margin:0 0 20px;line-height:1.6;color:#3a4055;">${addressBlock(order.shippingAddress)}</p>
    <p style="margin:24px 0;">${button(absoluteUrl(`/account/orders/${order.number}`), "View your order")}</p>
  `;
  return sendEmail({
    to: order.email,
    subject: `Order confirmed — ${order.number}`,
    html: layout(settings, "Order confirmed", body, `Thanks for shopping with ${settings.storeName}.`),
    type: EmailType.ORDER_CONFIRMATION,
    userId: order.userId,
    orderId: order.id,
  });
}

const STATUS_COPY: Record<string, string> = {
  PAID: "Your payment is confirmed and your order is queued for packing.",
  PROCESSING: "We are packing your order now.",
  SHIPPED: "Good news — your order is on its way.",
  DELIVERED: "Your order has been delivered. We hope you love it.",
  CANCELLED: "Your order has been cancelled. If you were charged, a refund will follow shortly.",
  REFUNDED: "Your order has been refunded.",
  PENDING: "Your order is awaiting payment.",
};

export async function sendOrderStatusEmail(order: OrderWithItems, status: string) {
  const settings = await getSettings();
  const body = `
    ${paragraphs(`Hi ${order.customerName},\n\n${STATUS_COPY[status] ?? `Your order status is now ${status}.`}`)}
    <p style="margin:0 0 20px;color:#697086;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Order ${escapeHtml(order.number)}</p>
    <p style="margin:24px 0;">${button(absoluteUrl(`/account/orders/${order.number}`), "Track your order")}</p>
  `;
  return sendEmail({
    to: order.email,
    subject: `Order ${escapeHtml(order.number)} — ${status.toLowerCase()}`,
    html: layout(settings, `Order ${status.toLowerCase()}`, body),
    type: EmailType.ORDER_STATUS,
    userId: order.userId,
    orderId: order.id,
  });
}

export async function sendAbandonedCartEmail(cart: CartWithProducts, recoveryUrl: string) {
  const settings = await getSettings();
  const items = cart.items
    .map((item) => {
      const image = item.product.images[0]?.url;
      return `<tr>
        <td style="padding:10px 0;border-bottom:1px solid #e6e2d8;width:52px;">${
          image
            ? `<img src="${escapeHtml(image)}" width="44" height="44" alt="" style="border-radius:8px;object-fit:cover;display:block;">`
            : ""
        }</td>
        <td style="padding:10px 0 10px 12px;border-bottom:1px solid #e6e2d8;color:#3a4055;">${escapeHtml(item.product.name)} × ${item.quantity}</td>
        <td style="padding:10px 0;border-bottom:1px solid #e6e2d8;text-align:right;color:#101734;font-weight:600;">${money(item.product.price * item.quantity, settings)}</td>
      </tr>`;
    })
    .join("");

  const body = `
    ${paragraphs(`Still thinking it over?\n\nThe items in your cart are waiting for you. We cannot reserve stock forever, so complete your order while they are still available.`)}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 22px;">${items}</table>
    <p style="margin:24px 0;">${button(recoveryUrl, "Return to your cart")}</p>
    <p style="margin:0;font-size:12px;color:#697086;">If you have already completed your order, please ignore this email.</p>
  `;
  return sendEmail({
    to: cart.email ?? "",
    subject: `Your ${settings.storeName} cart is still waiting`,
    html: layout(settings, "Your cart is still waiting", body, "Pick up where you left off."),
    type: EmailType.ABANDONED_CART,
    userId: cart.userId,
  });
}

export async function sendPasswordResetEmail(user: { id: string; email: string; name: string }, resetUrl: string) {
  const settings = await getSettings();
  const body = `
    ${paragraphs(`Hi ${user.name},\n\nWe received a request to reset your ${settings.storeName} password. This link is valid for one hour.`)}
    <p style="margin:24px 0;">${button(resetUrl, "Reset your password")}</p>
    <p style="margin:0;font-size:12px;color:#697086;">If you did not request this, you can safely ignore this email.</p>
  `;
  return sendEmail({
    to: user.email,
    subject: `Reset your ${settings.storeName} password`,
    html: layout(settings, "Reset your password", body),
    type: EmailType.PASSWORD_RESET,
    userId: user.id,
  });
}

export async function sendAdminOrderEmail(order: OrderWithItems) {
  const to = process.env.ADMIN_NOTIFICATION_EMAIL?.trim();
  if (!to) return false;

  const settings = await getSettings();
  const rows = order.items
    .map(
      (item) => `<tr>
        <td style="padding:8px 0;border-bottom:1px solid #e6e2d8;color:#3a4055;">${escapeHtml(item.name)} × ${item.quantity}</td>
        <td style="padding:8px 0;border-bottom:1px solid #e6e2d8;text-align:right;color:#101734;">${money(item.price * item.quantity, settings)}</td>
      </tr>`,
    )
    .join("");

  const body = `
    ${paragraphs(`A new order has been paid and is ready to process.\n\nOrder ${order.number} — ${money(order.total, settings)}`)}
    ${order.discount > 0 && order.couponCode ? `<p style="margin:0 0 10px;font-size:12px;color:#047857;">Coupon applied: ${escapeHtml(order.couponCode)} (−${money(order.discount, settings)})</p>` : ""}
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 18px;">${rows}</table>
    <p style="margin:0 0 6px;color:#697086;font-size:12px;text-transform:uppercase;letter-spacing:0.08em;">Customer</p>
    <p style="margin:0 0 16px;line-height:1.6;color:#3a4055;">
      ${escapeHtml(order.customerName)}<br>
      <a href="mailto:${escapeHtml(order.email)}" style="color:#475597;">${escapeHtml(order.email)}</a><br>
      ${escapeHtml(order.phone ?? "")}
    </p>
    <h2 style="font-size:15px;margin:20px 0 8px;">Delivery address</h2>
    <p style="margin:0 0 20px;line-height:1.6;color:#3a4055;">${addressBlock(order.shippingAddress)}</p>
    <p style="margin:24px 0;">${button(absoluteUrl(`/admin/orders/${order.id}`), "Open order in admin")}</p>
  `;

  return sendEmail({
    to,
    subject: `New paid order ${order.number} — ${money(order.total, settings)}`,
    html: layout(settings, "New paid order", body, `${order.customerName} placed ${order.number}.`),
    type: EmailType.ADMIN_NOTIFICATION,
    orderId: order.id,
  });
}

export async function sendTwoFactorCodeEmail(user: { id: string; email: string; name: string }, code: string) {
  const settings = await getSettings();
  const body = `
    ${paragraphs(`Hi ${user.name},\n\nUse this code to finish signing in to ${settings.storeName}.`)}
    <div style="margin:24px 0;padding:18px 20px;border-radius:12px;background:#e8ecf6;border:1px solid #d2ccbe;text-align:center;">
      <p style="margin:0 0 6px;font-size:11px;letter-spacing:0.12em;text-transform:uppercase;color:#697086;">Verification code</p>
      <p style="margin:0;font-size:32px;line-height:1.2;font-weight:700;letter-spacing:0.22em;color:#0a1130;">${escapeHtml(code)}</p>
    </div>
    <p style="margin:0 0 14px;line-height:1.65;color:#3a4055;">The code expires in 10 minutes and can only be used once.</p>
    <p style="margin:0;font-size:12px;color:#697086;">If you did not try to sign in, change your password immediately.</p>
  `;
  return sendEmail({
    to: user.email,
    subject: `Your ${settings.storeName} verification code`,
    html: layout(settings, "Your verification code", body, `Your ${settings.storeName} verification code is inside.`),
    type: EmailType.TWO_FACTOR_CODE,
    userId: user.id,
  });
}

export async function sendNewsletterWelcomeEmail(email: string) {
  const settings = await getSettings();
  const body = `
    ${paragraphs(`Thanks for subscribing to ${settings.storeName}.\n\nYou will be the first to hear about new arrivals, restocks and occasional offers. No spam — unsubscribe any time.`)}
    <p style="margin:24px 0;">${button(absoluteUrl("/products"), "Browse the shop")}</p>
  `;
  return sendEmail({
    to: email,
    subject: `You are on the list — ${settings.storeName}`,
    html: layout(settings, "You are on the list", body),
    type: EmailType.NEWSLETTER,
  });
}
