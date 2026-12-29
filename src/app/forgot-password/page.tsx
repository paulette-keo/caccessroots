import Link from "next/link";
import { Wordmark } from "@/components/wordmark";
import { requestPasswordReset } from "../auth/recovery/actions";

const errors: Record<string, string> = {
  invalid: "Enter a valid email address.",
  expired: "This reset link has expired or already been used. Request a new link below.",
  "update-failed": "We couldn’t save your new password. Request a new link and try a different password.",
};

export default function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: { status?: string };
}) {
  const status = searchParams.status ?? "";
  const error = Object.hasOwn(errors, status) ? errors[status] : undefined;

  return (
    <main className="min-h-screen grid place-items-center px-4 bg-oat-50">
      <div className="card p-8 w-full max-w-md">
        <Link href="/sign-in" className="text-sm text-olive-600">← Back to sign in</Link>
        <div className="mt-4 mb-2">
          <Wordmark size="sm" href={null} />
        </div>
        <h1 className="font-serif text-3xl text-forest-700 mt-2">Reset your password</h1>
        <p className="text-sm text-olive-700 mt-1">Enter the email address you use to sign in.</p>
        {status === "sent" && (
          <p role="status" className="mt-4 rounded-lg bg-brand-50 px-3 py-2 text-sm text-brand-800">
            If an account exists for that address, you’ll receive a password reset email.
            Check your spam folder if it doesn’t arrive.
          </p>
        )}
        {error && (
          <p role="alert" className="mt-4 rounded-lg bg-terra-50 px-3 py-2 text-sm text-terra-700">
            {error}
          </p>
        )}
        <form action={requestPasswordReset} className="space-y-4 mt-6">
          <div>
            <label className="label" htmlFor="email">Email</label>
            <input className="input" id="email" name="email" type="email" autoComplete="email" maxLength={254} required />
          </div>
          <button type="submit" className="btn-primary w-full">Send reset link</button>
        </form>
      </div>
    </main>
  );
}
