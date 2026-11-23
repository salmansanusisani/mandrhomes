import type { Metadata } from "next";
import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/db";
import { safeNextPath } from "@/lib/auth";
import { TWO_FACTOR_COOKIE, verifyTwoFactorToken } from "@/lib/two-factor";
import { ResendTwoFactorForm, TwoFactorForm } from "@/components/store/auth-forms";

export const metadata: Metadata = { title: "Verify sign-in", robots: { index: false, follow: false } };

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

export default async function TwoFactorPage({ searchParams }: { searchParams: SearchParams }) {
  const params = await searchParams;
  const next = safeNextPath(typeof params.next === "string" ? params.next : null, "/account");
  const store = await cookies();
  const pendingToken = store.get(TWO_FACTOR_COOKIE)?.value;
  const userId = pendingToken ? await verifyTwoFactorToken(pendingToken) : null;

  if (!userId) redirect(`/login?next=${encodeURIComponent(next)}`);

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { email: true, twoFactorEnabled: true },
  });
  if (!user || !user.twoFactorEnabled) redirect(`/login?next=${encodeURIComponent(next)}`);

  return (
    <div>
      <h1 className="display text-3xl font-semibold sm:text-4xl">Check your email</h1>
      <p className="mt-2 text-sm leading-relaxed text-muted">
        We sent a 6-digit verification code to <strong className="text-ink">{user.email}</strong>. It expires in 10 minutes.
      </p>
      <div className="mt-7">
        <TwoFactorForm next={next} />
        <ResendTwoFactorForm />
      </div>
      <p className="mt-6 text-center text-xs text-muted">
        Wrong email or need to start over? <Link href={`/login?next=${encodeURIComponent(next)}`} className="font-semibold text-brand hover:underline">Back to sign in</Link>
      </p>
    </div>
  );
}
