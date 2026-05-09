import { createHash } from "node:crypto";
import { cookies } from "next/headers";

export const ADMIN_SESSION_COOKIE = "chilli_admin_session";

function adminSecret() {
  return process.env.CHILLI_ADMIN_PASSWORD?.trim() || "chilli-local-admin";
}

export function adminSessionToken() {
  return createHash("sha256").update(adminSecret()).digest("hex");
}

export async function isAdminAuthenticated() {
  const cookieStore = await cookies();
  return cookieStore.get(ADMIN_SESSION_COOKIE)?.value === adminSessionToken();
}

export function setAdminSessionCookie() {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: adminSessionToken(),
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 12,
    },
  };
}

export function clearAdminSessionCookie() {
  return {
    name: ADMIN_SESSION_COOKIE,
    value: "",
    options: {
      httpOnly: true,
      sameSite: "lax" as const,
      path: "/",
      secure: process.env.NODE_ENV === "production",
      maxAge: 0,
    },
  };
}

export function verifyAdminPassword(password: string) {
  return password.trim() === adminSecret();
}
