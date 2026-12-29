"use server";

import { createClient } from "@supabase/supabase-js";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  getRecoveryToken,
  MIN_PASSWORD_LENGTH,
  RECOVERY_COOKIE,
  recoveryCookieOptions,
} from "@/lib/password-recovery";

function createRecoveryClient() {
  // Verify reset links independently of anyone already signed in on this browser.
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    { auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false } }
  );
}

export async function requestPasswordReset(formData: FormData) {
  const email = z.string().trim().max(254).email().safeParse(formData.get("email"));
  if (!email.success) redirect("/forgot-password?status=invalid");

  const { error } = await createRecoveryClient().auth.resetPasswordForEmail(email.data);
  if (error) {
    console.warn("Password reset email request failed", { status: error.status });
  }

  // Use the same response for every valid email address.
  redirect("/forgot-password?status=sent");
}

export async function completePasswordReset(requestId: string, formData: FormData) {
  const cookieStore = cookies();
  const token = getRecoveryToken(cookieStore.get(RECOVERY_COOKIE)?.value, requestId);
  if (!token) redirect("/forgot-password?status=expired");

  const formUrl = "/update-password?request=" + encodeURIComponent(requestId);
  const password = formData.get("password");
  if (typeof password !== "string" || password.length < MIN_PASSWORD_LENGTH) {
    redirect(formUrl + "&status=short");
  }
  if (password !== formData.get("confirmPassword")) {
    redirect(formUrl + "&status=mismatch");
  }

  const supabase = createRecoveryClient();
  const { data, error } = await supabase.auth.verifyOtp({
    token_hash: token,
    type: "recovery",
  });
  cookieStore.set(RECOVERY_COOKIE, "", { ...recoveryCookieOptions, maxAge: 0 });
  if (error || !data.session) redirect("/forgot-password?status=expired");

  const { error: updateError } = await supabase.auth.updateUser({ password });
  if (updateError) {
    console.warn("Password reset update failed", { status: updateError.status });
    redirect("/forgot-password?status=update-failed");
  }

  redirect("/sign-in?passwordReset=1");
}
