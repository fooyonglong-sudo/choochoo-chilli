import { NextResponse } from "next/server";
import { clearAdminSessionCookie } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";

export async function POST(request: Request) {
  await traceAndNotify({
    eventType: "admin_logout",
    source: "admin",
    summary: "Admin logged out",
  });

  const response = NextResponse.redirect(new URL("/admin", request.url), 303);
  response.cookies.set(clearAdminSessionCookie());
  return response;
}
