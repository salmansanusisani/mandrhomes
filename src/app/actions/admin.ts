"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import type { OrderStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { categorySchema, couponSchema, fieldErrors, heroSlideSchema, productSchema, settingsSchema } from "@/lib/validation";
import { slugify } from "@/lib/utils";
import { isSafeImageUrl, parseLines } from "@/lib/utils";
import { setOrderStatus, markOrderPaid } from "@/lib/orders";
import { sendAbandonedCartReminders } from "@/lib/abandoned";
import { sendOrderConfirmationEmail } from "@/lib/email";
import type { ActionState } from "@/lib/types";

async function ensureAdmin() {
  const session = await getSession();
  if (!session || session.role !== "ADMIN") redirect("/login?next=%2Fadmin");
  return session;
}

function revalidateStorefront(slug?: string) {
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath("/admin/products");
  if (slug) revalidatePath(`/products/${slug}`);
}

async function uniqueSlug(base: string, excludeId?: string) {
  const root = slugify(base) || `product-${randomBytes(3).toString("hex")}`;
  let candidate = root;
  let index = 2;
  while (
    await prisma.product.findFirst({
      where: { slug: candidate, ...(excludeId ? { id: { not: excludeId } } : {}) },
      select: { id: true },
    })
  ) {
    candidate = `${root}-${index++}`;
  }
  return candidate;
}

export async function saveProductAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await ensureAdmin();

  const parsed = productSchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    sku: formData.get("sku") ?? "",
    categoryId: formData.get("categoryId"),
    shortDescription: formData.get("shortDescription"),
    description: formData.get("description"),
    price: formData.get("price"),
    compareAtPrice: formData.get("compareAtPrice"),
    stock: formData.get("stock"),
    lowStockThreshold: formData.get("lowStockThreshold"),
    brand: formData.get("brand") ?? "",
    tags: formData.get("tags") ?? "",
    images: formData.get("images") ?? "",
    isActive: formData.get("isActive"),
    isFeatured: formData.get("isFeatured"),
  });

  if (!parsed.success) return { ok: false, message: "Please check the form.", errors: fieldErrors(parsed.error) };

  const data = parsed.data;
  const category = await prisma.category.findUnique({ where: { id: data.categoryId } });
  if (!category) return { ok: false, message: "Choose a valid category.", errors: { categoryId: "Invalid category" } };

  const slug = await uniqueSlug(data.slug || data.name, data.id);
  const images = parseLines(data.images).filter(isSafeImageUrl).slice(0, 8);
  const tags = data.tags
    ? data.tags.split(",").map((tag) => tag.trim()).filter(Boolean).slice(0, 12)
    : [];

  let sku = data.sku?.trim() ?? "";
  if (!sku) {
    sku = `SW-${slug.slice(0, 10).toUpperCase().replace(/-/g, "")}-${randomBytes(2).toString("hex").toUpperCase()}`;
  }
  const skuConflict = await prisma.product.findFirst({
    where: { sku, ...(data.id ? { id: { not: data.id } } : {}) },
    select: { id: true },
  });
  if (skuConflict) {
    return { ok: false, message: "That SKU is already in use.", errors: { sku: "SKU already exists" } };
  }

  const scalar = {
    name: data.name,
    slug,
    sku,
    categoryId: data.categoryId,
    shortDescription: data.shortDescription,
    description: data.description,
    price: Math.round(data.price * 100),
    compareAtPrice: data.compareAtPrice != null ? Math.round(data.compareAtPrice * 100) : null,
    stock: data.stock,
    lowStockThreshold: data.lowStockThreshold,
    brand: data.brand || "M&R Object",
    tags,
    isActive: data.isActive,
    isFeatured: data.isFeatured,
  };

  let savedProduct: { id: string; slug: string } | null = null;

  try {
    savedProduct = await prisma.$transaction(async (tx) => {
      const saved = data.id
        ? await tx.product.update({ where: { id: data.id }, data: scalar })
        : await tx.product.create({ data: scalar });
      await tx.productImage.deleteMany({ where: { productId: saved.id } });
      if (images.length > 0) {
        await tx.productImage.createMany({
          data: images.map((url, position) => ({ productId: saved.id, url, alt: data.name, position })),
        });
      }
      return { id: saved.id, slug: saved.slug };
    });

    revalidateStorefront(savedProduct.slug);
    revalidatePath(`/admin/products/${savedProduct.id}`);
  } catch (error) {
    console.error("[admin] save product failed", error);
    return { ok: false, message: "Could not save the product. Please try again." };
  }

  redirect(`/admin/products/${savedProduct.id}?saved=1`);
}

export async function deleteProductAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const product = await prisma.product.findUnique({ where: { id }, select: { slug: true } });
  await prisma.product.delete({ where: { id } });
  revalidateStorefront(product?.slug);
  redirect("/admin/products?deleted=1");
}

export async function toggleProductActiveAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const product = await prisma.product.findUnique({ where: { id }, select: { isActive: true, slug: true } });
  if (!product) return;
  await prisma.product.update({ where: { id }, data: { isActive: !product.isActive } });
  revalidateStorefront(product.slug);
  revalidatePath("/admin/products");
}

export async function saveCategoryAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await ensureAdmin();
  const parsed = categorySchema.safeParse({
    id: formData.get("id") || undefined,
    name: formData.get("name"),
    slug: formData.get("slug") ?? "",
    description: formData.get("description") ?? "",
    image: formData.get("image") ?? "",
    sortOrder: formData.get("sortOrder") ?? 0,
  });
  if (!parsed.success) return { ok: false, message: "Please check the form.", errors: fieldErrors(parsed.error) };

  const data = parsed.data;
  const slug = slugify(data.slug || data.name);
  const conflict = await prisma.category.findFirst({
    where: { slug, ...(data.id ? { id: { not: data.id } } : {}) },
    select: { id: true },
  });
  if (conflict) return { ok: false, message: "A category with that slug already exists." };

  if (data.id) {
    await prisma.category.update({
      where: { id: data.id },
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        image: data.image || null,
        sortOrder: data.sortOrder,
      },
    });
  } else {
    await prisma.category.create({
      data: {
        name: data.name,
        slug,
        description: data.description || null,
        image: data.image || null,
        sortOrder: data.sortOrder,
      },
    });
  }

  revalidatePath("/admin/categories");
  revalidatePath("/");
  revalidatePath("/products");
  revalidatePath(`/products?category=${slug}`);
  return { ok: true, message: data.id ? "Category updated." : "Category created." };
}

export async function deleteCategoryAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const count = await prisma.product.count({ where: { categoryId: id } });
  if (count > 0) redirect("/admin/categories?error=has_products");
  await prisma.category.delete({ where: { id } });
  revalidatePath("/admin/categories");
  revalidatePath("/");
  revalidatePath("/products");
  redirect("/admin/categories?deleted=1");
}

const orderStatusSchema = z.enum(["PENDING", "PAID", "PROCESSING", "SHIPPED", "DELIVERED", "CANCELLED", "REFUNDED"]);

export async function updateOrderStatusAction(formData: FormData) {
  const session = await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  const parsed = orderStatusSchema.safeParse(formData.get("status"));
  if (!id || !parsed.success) return;
  await setOrderStatus(id, parsed.data as OrderStatus, {
    id: session.id,
    name: session.name,
    role: session.role,
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin");
  revalidatePath("/account/orders");
}

export async function markOrderPaidManuallyAction(formData: FormData) {
  const session = await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const order = await prisma.order.findUnique({ where: { id } });
  if (!order || order.paymentStatus === "SUCCESS") return;

  let reference = order.paymentReference;
  if (!reference) {
    reference = `MANUAL-${randomBytes(6).toString("hex").toUpperCase()}`;
    await prisma.order.update({ where: { id }, data: { paymentReference: reference } });
  }
  await markOrderPaid(reference, {
    amountMinor: null,
    actor: { id: session.id, name: session.name, role: session.role },
  });
  revalidatePath("/admin/orders");
  revalidatePath(`/admin/orders/${id}`);
  revalidatePath("/admin");
}

export async function resendOrderConfirmationAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const order = await prisma.order.findUnique({ where: { id }, include: { items: true } });
  if (!order) return;
  await sendOrderConfirmationEmail(order);
  revalidatePath("/admin/emails");
}

async function setReviewStatus(formData: FormData, status: "APPROVED" | "REJECTED") {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const review = await prisma.review.update({
    where: { id },
    data: { status },
    include: { product: { select: { slug: true } } },
  });
  revalidatePath("/admin/reviews");
  revalidatePath(`/products/${review.product.slug}`);
  revalidatePath("/");
}

export async function approveReviewAction(formData: FormData) {
  await setReviewStatus(formData, "APPROVED");
}

export async function rejectReviewAction(formData: FormData) {
  await setReviewStatus(formData, "REJECTED");
}

export async function deleteReviewAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const review = await prisma.review.findUnique({ where: { id }, include: { product: { select: { slug: true } } } });
  if (!review) return;
  await prisma.review.delete({ where: { id } });
  revalidatePath("/admin/reviews");
  revalidatePath(`/products/${review.product.slug}`);
  revalidatePath("/");
}

export async function sendCartReminderAction(formData: FormData) {
  await ensureAdmin();
  const cartId = String(formData.get("cartId") ?? "");
  if (!cartId) return;
  const result = await sendAbandonedCartReminders({ cartId, force: true });
  revalidatePath("/admin/carts");
  redirect(`/admin/carts?reminded=${result.sent}&failed=${result.failed}`);
}

export async function runAllCartRemindersAction() {
  await ensureAdmin();
  const result = await sendAbandonedCartReminders();
  revalidatePath("/admin/carts");
  redirect(`/admin/carts?reminded=${result.sent}&failed=${result.failed}`);
}

export async function updateSettingsAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await ensureAdmin();

  const raw = {
    storeName: formData.get("storeName"),
    tagline: formData.get("tagline"),
    currency: formData.get("currency"),
    shippingFlat: formData.get("shippingFlat"),
    abujaShippingFee: formData.get("abujaShippingFee"),
    freeShippingThreshold: formData.get("freeShippingThreshold"),
    taxRate: Number(formData.get("taxRate") ?? 0) / 100,
    supportEmail: formData.get("supportEmail"),
    supportPhone: formData.get("supportPhone"),
    address: formData.get("address"),
    address2: formData.get("address2"),
    instagram: formData.get("instagram") ?? "",
    tiktok: formData.get("tiktok") ?? "",
    x: formData.get("x") ?? "",
    facebook: formData.get("facebook") ?? "",
    lowStockThreshold: formData.get("lowStockThreshold"),
    abandonedCartHours: formData.get("abandonedCartHours"),
    abandonedCartMaxReminders: formData.get("abandonedCartMaxReminders"),
  };

  const parsed = settingsSchema.safeParse(raw);
  if (!parsed.success) return { ok: false, message: "Please check the settings.", errors: fieldErrors(parsed.error) };

  const values: Record<string, unknown> = {
    ...parsed.data,
    shippingFlat: Math.round(parsed.data.shippingFlat * 100),
    abujaShippingFee: Math.round(parsed.data.abujaShippingFee * 100),
    freeShippingThreshold: Math.round(parsed.data.freeShippingThreshold * 100),
  };

  const fields = [
    "storeName",
    "tagline",
    "currency",
    "shippingFlat",
    "abujaShippingFee",
    "freeShippingThreshold",
    "taxRate",
    "supportEmail",
    "supportPhone",
    "address",
    "address2",
    "instagram",
    "tiktok",
    "x",
    "facebook",
    "lowStockThreshold",
    "abandonedCartHours",
    "abandonedCartMaxReminders",
  ];

  await prisma.$transaction(
    fields.map((key) =>
      prisma.setting.upsert({
        where: { key },
        update: { value: values[key] as never },
        create: { key, value: values[key] as never },
      }),
    ),
  );

  revalidatePath("/", "layout");
  revalidatePath("/admin/settings");
  return { ok: true, message: "Settings saved." };
}

export async function saveHeroSlidesAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await ensureAdmin();

  const keys = [
    "image",
    "alt",
    "eyebrow",
    "title",
    "accent",
    "copy",
    "href",
    "label",
    "secondaryHref",
    "secondaryLabel",
  ] as const;

  const parsedSlides = [1, 2, 3].map((position) => {
    const raw: Record<string, string> = {};
    for (const key of keys) raw[key] = String(formData.get(`slide-${position}-${key}`) ?? "");
    return { position, result: heroSlideSchema.safeParse(raw) };
  });

  const errors: Record<string, string> = {};
  for (const entry of parsedSlides) {
    if (!entry.result.success) {
      for (const [key, message] of Object.entries(fieldErrors(entry.result.error))) {
        errors[`slide-${entry.position}-${key}`] = message;
      }
    }
  }
  if (Object.keys(errors).length > 0) {
    return { ok: false, message: "Please check the hero slides.", errors };
  }

  await prisma.$transaction(
    parsedSlides.map((entry) => {
      const data = entry.result.success ? entry.result.data : null;
      if (!data) throw new Error("Invalid hero slide");
      return prisma.heroSlide.upsert({
        where: { position: entry.position },
        update: { ...data, isActive: true },
        create: { position: entry.position, ...data, isActive: true },
      });
    }),
  );

  revalidatePath("/");
  revalidatePath("/admin/hero");
  return { ok: true, message: "Hero slides saved." };
}

export async function createCouponAction(_previous: ActionState, formData: FormData): Promise<ActionState> {
  await ensureAdmin();

  const parsed = couponSchema.safeParse({
    code: formData.get("code") ?? "",
    description: formData.get("description") ?? "",
    type: formData.get("type"),
    value: formData.get("value"),
    minSubtotal: formData.get("minSubtotal") ?? 0,
    maxUses: formData.get("maxUses") ?? "",
    expiresAt: formData.get("expiresAt") ?? "",
    isActive: formData.get("isActive"),
  });

  if (!parsed.success) return { ok: false, message: "Please check the coupon details.", errors: fieldErrors(parsed.error) };

  const data = parsed.data;
  if (data.type === "PERCENT" && data.value > 100) {
    return { ok: false, message: "Percentage discount cannot exceed 100%.", errors: { value: "Maximum is 100" } };
  }
  if (data.maxUses !== undefined && data.maxUses !== null && data.maxUses < 1) {
    return { ok: false, message: "Maximum uses must be at least 1.", errors: { maxUses: "Minimum is 1" } };
  }

  let expiresAt: Date | null = null;
  if (data.expiresAt) {
    expiresAt = new Date(data.expiresAt);
    if (Number.isNaN(expiresAt.getTime())) {
      return { ok: false, message: "Enter a valid expiry date.", errors: { expiresAt: "Invalid date" } };
    }
  }

  const existing = await prisma.coupon.findUnique({ where: { code: data.code }, select: { id: true } });
  if (existing) return { ok: false, message: "That coupon code already exists.", errors: { code: "Already in use" } };

  await prisma.coupon.create({
    data: {
      code: data.code,
      description: data.description || null,
      type: data.type,
      value: data.type === "FIXED" ? Math.round(data.value * 100) : Math.round(data.value),
      minSubtotal: Math.round((data.minSubtotal ?? 0) * 100),
      maxUses: data.maxUses ?? null,
      expiresAt,
      isActive: data.isActive,
    },
  });

  revalidatePath("/admin/coupons");
  return { ok: true, message: `Coupon ${data.code} created.` };
}

export async function toggleCouponAction(formData: FormData) {
  await ensureAdmin();
  const id = String(formData.get("id") ?? "");
  if (!id) return;
  const coupon = await prisma.coupon.findUnique({ where: { id }, select: { isActive: true } });
  if (!coupon) return;
  await prisma.coupon.update({ where: { id }, data: { isActive: !coupon.isActive } });
  revalidatePath("/admin/coupons");
}
