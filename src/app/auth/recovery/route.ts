import { randomUUID } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import {
  isRecoveryToken,
  RECOVERY_COOKIE,
  recoveryCookieOptions,
} from "@/lib/password-recovery";

export function GET(request: NextRequest) {
  const tokens = request.nextUrl.searchParams.getAll("token_hash");
  const token = tokens[0];
  const valid = tokens.length === 1 && isRecoveryToken(token);
  const destination = new URL(
    valid ? "/update-password" : "/forgot-password?status=expired",
    request.url
  );
  const requestId = randomUUID();

  if (valid) {
    destination.searchParams.set("request", requestId);
  }

  const response = NextResponse.redirect(destination, { status: 303 });
  response.headers.set("Cache-Control", "no-store");
  response.headers.set("Referrer-Policy", "no-referrer");

  // Delay using the one-time token until the password form is submitted.
  if (valid) {
    response.cookies.set(RECOVERY_COOKIE, [requestId, token].join("."), recoveryCookieOptions);
  }

  return response;
}
