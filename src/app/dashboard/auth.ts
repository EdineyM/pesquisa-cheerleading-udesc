import { cookies } from "next/headers";
import { createHash, timingSafeEqual } from "node:crypto";

export const DASH_COOKIE = "dash_auth";

/** Cookie value the client must present: sha256 of the configured password. */
export function expectedToken(): string | null {
  const pwd = process.env.DASHBOARD_PASSWORD;
  if (!pwd) return null;
  return createHash("sha256").update(pwd).digest("hex");
}

export async function isAuthenticated(): Promise<boolean> {
  const token = expectedToken();
  if (!token) return false;

  const cookie = (await cookies()).get(DASH_COOKIE)?.value;
  if (!cookie) return false;

  const a = Buffer.from(cookie);
  const b = Buffer.from(token);
  return a.length === b.length && timingSafeEqual(a, b);
}
