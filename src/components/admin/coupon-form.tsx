"use client";

import { useActionState } from "react";
import { useFormStatus } from "react-dom";
import { AlertCircle, Loader2 } from "lucide-react";
import { createCouponAction } from "@/app/actions/admin";

function Submit() {
  const { pending } = useFormStatus();
  return (
    <button type="submit" className="btn-primary" disabled={pending}>
      {pending && <Loader2 className="h-4 w-4 animate-spin" />}
      {pending ? "Creating…" : "Create coupon"}
    </button>
  );
}

function Field({
  label,
  name,
  error,
  hint,
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & { label: string; name: string; error?: string; hint?: string }) {
  return (
    <div>
      <label htmlFor={name} className="label">{label}</label>
      <input id={name} name={name} className="input" {...props} />
      {hint && <p className="mt-1 text-[11px] text-muted">{hint}</p>}
      {error && <p className="mt-1 text-xs text-rose-600">{error}</p>}
    </div>
  );
}

export function CouponForm() {
  const [state, action] = useActionState(createCouponAction, null);
  const errors = state?.errors ?? {};

  if (state?.ok) {
    return (
      <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
        {state.message}
        <button type="button" className="ml-2 font-semibold underline" onClick={() => window.location.reload()}>
          Create another
        </button>
      </div>
    );
  }

  return (
    <form action={action} className="space-y-4">
      {state?.message && !state.ok && (
        <div className="flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{state.message}</span>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Coupon code" name="code" error={errors.code} placeholder="WELCOME10" required />
        <div>
          <label htmlFor="type" className="label">Discount type</label>
          <select id="type" name="type" className="input" defaultValue="PERCENT">
            <option value="PERCENT">Percentage (%)</option>
            <option value="FIXED">Fixed amount (₦)</option>
          </select>
        </div>
        <Field label="Value" name="value" type="number" min="1" step="1" error={errors.value} hint="Percent 1–100, or amount in ₦ for fixed." required />
        <Field label="Minimum spend (₦)" name="minSubtotal" type="number" min="0" step="0.01" defaultValue="0" error={errors.minSubtotal} />
        <Field label="Maximum uses" name="maxUses" type="number" min="1" step="1" error={errors.maxUses} hint="Leave blank for unlimited uses." />
        <Field label="Expires at" name="expiresAt" type="datetime-local" error={errors.expiresAt} hint="Leave blank for no expiry." />
        <div className="sm:col-span-2">
          <Field label="Description (optional)" name="description" error={errors.description} placeholder="Launch offer for new customers" />
        </div>
        <label className="flex items-center gap-2 text-sm sm:col-span-2">
          <input type="checkbox" name="isActive" defaultChecked className="h-4 w-4 accent-brand" />
          Active — customers can use this coupon
        </label>
      </div>

      <Submit />
    </form>
  );
}
