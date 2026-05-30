import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { updateProductInventory } from "@/lib/chilli-data";

export async function POST(request: Request, { params }: { params: Promise<{ slug: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { slug } = await params;
  const form = await request.formData();
  const stockQuantity = Number(form.get("stock_quantity") ?? NaN);
  const active = String(form.get("active") ?? "true").trim() === "true";
  const redirectTo = String(form.get("redirect_to") ?? "/admin").trim() || "/admin";

  if (!Number.isFinite(stockQuantity) || stockQuantity < 0) {
    const redirectUrl = new URL(redirectTo, request.url);
    redirectUrl.searchParams.set("inventory_error", "1");
    return NextResponse.redirect(redirectUrl, 303);
  }

  try {
    await updateProductInventory(slug, stockQuantity, active);
    await traceAndNotify({
      eventType: "product_inventory_updated",
      source: "admin",
      summary: `Inventory updated for ${slug}`,
      payload: { slug, stockQuantity, active },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update inventory" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL(redirectTo, request.url), 303);
}
