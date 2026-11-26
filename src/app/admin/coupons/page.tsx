import type { Metadata } from "next";
import Link from "next/link";
import { prisma } from "@/lib/db";
import { getCouponStatus } from "@/lib/coupons";
import { formatDateTime, formatMoney } from "@/lib/utils";
import { toggleCouponAction } from "@/app/actions/admin";
import { CouponForm } from "@/components/admin/coupon-form";

export const metadata: Metadata = { title: "Coupons" };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

const FILTERS = [
  { key: "", label: "All" },
  { key: "active", label: "Active" },
  { key: "used", label: "Used" },
  { key: "expired", label: "Expired" },
  { key: "inactive", label: "Inactive" },
];

export default async function AdminCouponsPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const filter = typeof params.status === "string" ? params.status : "";
  const coupons = await prisma.coupon.findMany({ orderBy: { createdAt: "desc" } });

  const filtered = coupons.filter((coupon) => {
    const status = getCouponStatus(coupon);
    if (!filter) return true;
    if (filter === "used") return coupon.usageCount > 0 || status === "USED";
    if (filter === "expired") return status === "EXPIRED";
    if (filter === "active") return status === "ACTIVE";
    if (filter === "inactive") return status === "INACTIVE" || status === "SCHEDULED";
    return false;
  });

  return (
    <div className="space-y-5">
      <div>
        <p className="text-[11px] font-semibold uppercase tracking-[0.16em] text-muted">Marketing</p>
        <h1 className="display mt-1 text-3xl font-semibold">Coupons</h1>
        <p className="mt-1 text-sm text-muted">Create discount codes and track used, expired and active offers.</p>
      </div>

      <div className="flex flex-wrap gap-2">
        {FILTERS.map((item) => (
          <Link
            key={item.key}
            href={item.key ? `/admin/coupons?status=${item.key}` : "/admin/coupons"}
            className={`btn-sm ${filter === item.key ? "btn-primary" : "btn-outline"}`}
          >
            {item.label}
          </Link>
        ))}
      </div>

      <div className="rounded-2xl border border-sand bg-white p-5">
        <h2 className="text-sm font-semibold">Create a coupon</h2>
        <div className="mt-4">
          <CouponForm />
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-sand bg-white">
        <div className="overflow-x-auto">
          <table className="table-admin min-w-[900px]">
            <thead>
              <tr>
                <th>Code</th>
                <th>Discount</th>
                <th>Uses</th>
                <th>Minimum</th>
                <th>Expires</th>
                <th>Status</th>
                <th>Created</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((coupon) => {
                const status = getCouponStatus(coupon);
                const discount = coupon.type === "PERCENT" ? `${coupon.value}%` : formatMoney(coupon.value, "NGN");
                return (
                  <tr key={coupon.id}>
                    <td>
                      <p className="font-semibold">{coupon.code}</p>
                      {coupon.description && <p className="text-[11px] text-muted">{coupon.description}</p>}
                    </td>
                    <td>{discount}</td>
                    <td>{coupon.usageCount}{coupon.maxUses !== null ? ` / ${coupon.maxUses}` : ""}</td>
                    <td>{coupon.minSubtotal > 0 ? formatMoney(coupon.minSubtotal, "NGN") : "—"}</td>
                    <td className="whitespace-nowrap text-xs">{coupon.expiresAt ? formatDateTime(coupon.expiresAt) : "No expiry"}</td>
                    <td>
                      <span className={`badge ${
                        status === "ACTIVE" ? "bg-emerald-50 text-emerald-700"
                          : status === "USED" ? "bg-blue-50 text-blue-700"
                            : status === "EXPIRED" ? "bg-rose-50 text-rose-700"
                              : "bg-amber-50 text-amber-700"
                      }`}>
                        {status === "USED" && coupon.usageCount === 0 ? "Used" : status}
                      </span>
                    </td>
                    <td className="whitespace-nowrap text-xs text-muted">{formatDateTime(coupon.createdAt)}</td>
                    <td>
                      <form action={toggleCouponAction}>
                        <input type="hidden" name="id" value={coupon.id} />
                        <button type="submit" className="text-xs font-semibold text-brand hover:underline">
                          {coupon.isActive ? "Disable" : "Enable"}
                        </button>
                      </form>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr><td colSpan={8} className="py-14 text-center text-sm text-muted">No coupons found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
