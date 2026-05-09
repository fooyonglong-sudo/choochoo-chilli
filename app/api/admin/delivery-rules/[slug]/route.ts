import { NextResponse } from "next/server";

import { isAdminAuthenticated } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { updateDeliveryRule } from "@/lib/chilli-data";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  const form = await request.formData();
  const fee = Number(form.get("fee") ?? NaN);
  const active = String(form.get("active") ?? "true").trim() === "true";

  if (!Number.isFinite(fee) || fee < 0) {
    return NextResponse.json({ error: "Invalid fee" }, { status: 400 });
  }

  try {
    await updateDeliveryRule(slug, fee, active);
    await traceAndNotify({
      eventType: "delivery_rule_updated",
      source: "admin",
      summary: `Delivery rule ${slug} updated`,
      payload: { slug, fee, active },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update delivery rule" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL("/admin", request.url), 303);
}
