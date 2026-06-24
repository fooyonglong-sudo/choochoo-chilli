import { NextResponse } from "next/server";
import { isAdminAuthenticated } from "@/lib/admin-auth";
import { traceAndNotify } from "@/lib/trace";
import { updateOrderItems, type OrderItemInput } from "@/lib/chilli-data";
import { siteRedirectUrl } from "@/lib/site-url";

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { id } = await params;
  const form = await request.formData();
  const redirectTo = String(form.get("redirect_to") ?? "/admin?section=orders").trim() || "/admin?section=orders";
  const items: OrderItemInput[] = [];

  for (const [key, value] of form.entries()) {
    if (!key.startsWith("quantity__")) continue;
    const productSlug = key.replace("quantity__", "").trim();
    const quantity = Number(value ?? 0);
    if (productSlug && Number.isFinite(quantity) && quantity > 0) {
      items.push({ productSlug, quantity });
    }
  }

  if (!items.length) {
    return NextResponse.redirect(siteRedirectUrl(`${redirectTo}${redirectTo.includes("?") ? "&" : "?"}order_items_error=empty`), 303);
  }

  try {
    await updateOrderItems(id, items);
    await traceAndNotify({
      eventType: "order_items_updated",
      source: "admin",
      summary: `Order ${id} items amended by admin`,
      payload: { orderId: id, items },
    });
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to update order items" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(redirectTo), 303);
}
