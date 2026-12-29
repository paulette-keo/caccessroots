export const RECOVERY_COOKIE = "caccessroots-recovery";
export const MIN_PASSWORD_LENGTH = 8;

export const recoveryCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  path: "/update-password",
  maxAge: 15 * 60,
} as const;

export function isRecoveryToken(value: string | null | undefined): value is string {
  return typeof value === "string" && /^[a-zA-Z0-9_-]{1,512}$/.test(value);
}

export function getRecoveryToken(
  cookieValue: string | undefined,
  requestId: string
) {
  const [cookieId, token, extra] = cookieValue?.split(".") ?? [];
  return requestId && cookieId === requestId && !extra && isRecoveryToken(token)
    ? token
    : undefined;
}
