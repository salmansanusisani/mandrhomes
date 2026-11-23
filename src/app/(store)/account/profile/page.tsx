import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { formatDate } from "@/lib/utils";
import { PasswordForm, ProfileForm, TwoFactorSettingsForm } from "@/components/store/account-forms";

export default async function ProfilePage() {
  const user = await requireUser("/account/profile");
  const account = await prisma.user.findUnique({
    where: { id: user.id },
    select: { twoFactorEnabled: true },
  });
  const twoFactorEnabled = account?.twoFactorEnabled ?? false;

  return (
    <div className="space-y-5">
      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Profile details</h2>
        <p className="mt-1 text-xs text-muted">Member since {formatDate(user.createdAt)}</p>
        <div className="mt-5 max-w-lg">
          <ProfileForm name={user.name} phone={user.phone ?? ""} />
          <div className="mt-4">
            <label className="label">Email address</label>
            <input value={user.email} readOnly className="input bg-sand/30 text-muted" />
            <p className="mt-1 text-[11px] text-muted">Contact support if you need to change your email.</p>
          </div>
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <h2 className="text-lg font-semibold">Password</h2>
        <p className="mt-1 text-xs text-muted">Use at least 8 characters and avoid reusing old passwords.</p>
        <div className="mt-5 max-w-lg">
          <PasswordForm />
        </div>
      </section>

      <section className="card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-semibold">Two-factor authentication</h2>
            <p className="mt-1 text-xs text-muted">Require a 6-digit code sent to your email when you sign in.</p>
          </div>
          <span className={`rounded-full px-3 py-1 text-[11px] font-semibold ${twoFactorEnabled ? "bg-emerald-50 text-emerald-700" : "bg-sand/60 text-muted"}`}>
            {twoFactorEnabled ? "Enabled" : "Disabled"}
          </span>
        </div>
        <div className="mt-5 max-w-lg">
          <TwoFactorSettingsForm enabled={twoFactorEnabled} />
        </div>
      </section>
    </div>
  );
}
