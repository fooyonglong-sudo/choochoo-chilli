import { NextResponse } from "next/server";

import { isAdminAuthenticated } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { updateDeliveryRule } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  const form = await request.formData();
  const fee = Number(form.get("fee") ?? NaN);
  const minOrder = Number(form.get("min_order") ?? NaN);
  const active = String(form.get("active") ?? "true").trim() === "true";
  const redirectTo = String(form.get("redirect_to") ?? "/admin").trim() || "/admin";

  if (!Number.isFinite(fee) || fee < 0 || !Number.isFinite(minOrder) || minOrder < 0) {
    return NextResponse.json({ error: "Invalid fee" }, { status: 400 });
  }

  try {
    await updateDeliveryRule(slug, fee, minOrder, active);
    await traceAndNotify({
      eventType: "delivery_rule_updated",
      source: "admin",
      summary: `Delivery rule ${slug} updated`,
      payload: { slug, fee, minOrder, active },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update delivery rule" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
