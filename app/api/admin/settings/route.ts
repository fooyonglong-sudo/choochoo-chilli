import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { query } from "@/lib/db";
import { siteRedirectUrl } from "@/lib/site-url";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const formData = await request.formData();
  const redirectTo = String(formData.get("redirect_to") ?? "/admin").trim() || "/admin";
  const updates: Array<[string, string]> = [];

  for (const [key, value] of formData.entries()) {
    if (key === "redirect_to") {
      continue;
    }
    updates.push([key, value.toString()]);
  }

  await query(
    `CREATE TABLE IF NOT EXISTS site_settings (
       key TEXT PRIMARY KEY,
       value TEXT NOT NULL DEFAULT '',
       updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
     )`
  );

  for (const [key, value] of updates) {
    await query(
      `INSERT INTO site_settings (key, value, updated_at)
       VALUES ($1, $2, NOW())
       ON CONFLICT (key) DO UPDATE SET value = $2, updated_at = NOW()`,
      [key, value]
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
