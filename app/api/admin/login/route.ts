import { NextResponse } from "next/server";
import { setAdminSessionCookie, verifyAdminPassword } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { siteRedirectUrl } from "@/lib/site-url";

export async function POST(request: Request) {
  const form = await request.formData();
  const password = String(form.get("password") ?? "").trim();

  if (!verifyAdminPassword(password)) {
    await traceAndNotify({
      eventType: "admin_login_failed",
      source: "admin",
      status: "blocked",
      summary: "Admin login attempt failed",
    });
    return NextResponse.redirect(siteRedirectUrl("/admin?error=1"), 303);
  }

  await traceAndNotify({
    eventType: "admin_login_success",
    source: "admin",
    summary: "Admin logged in",
  });

  const response = NextResponse.redirect(siteRedirectUrl("/admin"), 303);
  response.cookies.set(setAdminSessionCookie());
  return response;
}
