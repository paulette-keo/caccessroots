import Link from "next/link";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { Wordmark } from "@/components/wordmark";
import {
  getRecoveryToken,
  MIN_PASSWORD_LENGTH,
  RECOVERY_COOKIE,
} from "@/lib/password-recovery";
import { completePasswordReset } from "../auth/recovery/actions";

export default function UpdatePasswordPage({
  searchParams,
}: {
  searchParams: { request?: string; status?: string };
}) {
  const requestId = searchParams.request ?? "";
  if (!getRecoveryToken(cookies().get(RECOVERY_COOKIE)?.value, requestId)) {
    redirect("/forgot-password?status=expired");
  }

  const status = searchParams.status;
  const error =
    status === "mismatch" ? "The passwords don’t match." :
    status === "short" ? "Use at least 8 characters." :
    undefined;

  return (
    <main className="min-h-screen grid place-items-center px-4 bg-oat-50">
      <div className="card p-8 w-full max-w-md">
        <Wordmark size="sm" href={null} />
        <h1 className="font-serif text-3xl text-forest-700 mt-4">Choose a new password</h1>
        <p className="text-sm text-olive-700 mt-1">Use at least {MIN_PASSWORD_LENGTH} characters.</p>
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-terra-50 px-3 py-2 text-sm text-terra-700">
            {error}
          </p>
        )}
        <form action={completePasswordReset.bind(null, requestId)} className="space-y-4 mt-6">
          <div>
            <label className="label" htmlFor="password">New password</label>
            <input className="input" id="password" name="password" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} required />
          </div>
          <div>
            <label className="label" htmlFor="confirmPassword">Confirm new password</label>
            <input className="input" id="confirmPassword" name="confirmPassword" type="password" autoComplete="new-password" minLength={MIN_PASSWORD_LENGTH} required />
          </div>
          <button type="submit" className="btn-primary w-full">Save new password</button>
        </form>
        <p className="mt-6 text-center text-sm">
          <Link href="/forgot-password" className="text-brand-700 underline">Request a new reset link</Link>
        </p>
      </div>
    </main>
  );
}
