import { NextResponse } from "next/server";
import { createOrderIntent } from "@/lib/chilli-data";
import { getCheckoutMode } from "@/lib/checkout";

export async function POST(request: Request) {
  const form = await request.formData();
  const customerName = String(form.get("customer_name") ?? "").trim();
  const customerEmail = String(form.get("customer_email") ?? "").trim();
  const customerPhone = String(form.get("customer_phone") ?? "").trim();
  const deliveryMethod = String(form.get("delivery_method") ?? "delivery").trim();
  const notes = String(form.get("notes") ?? "").trim();
  const productSlug = String(form.get("product_slug") ?? "").trim();
  const quantity = Number(form.get("quantity") ?? 1);
  const itemsRaw = String(form.get("items") ?? "").trim();
  let items: Array<{ productSlug: string; quantity: number }> = [];

  if (itemsRaw) {
    try {
      const parsed = JSON.parse(itemsRaw) as Array<{ productSlug?: string; quantity?: number }>;
      items = parsed
        .map((item) => ({
          productSlug: String(item.productSlug ?? "").trim(),
          quantity: Number(item.quantity ?? 0),
        }))
        .filter((item) => Boolean(item.productSlug) && Number.isFinite(item.quantity) && item.quantity > 0);
    } catch {
      return NextResponse.json({ error: "Invalid items payload" }, { status: 400 });
    }
  }

  if (!customerName || !customerEmail || !customerPhone || (!items.length && (!productSlug || !Number.isFinite(quantity) || quantity < 1))) {
    return NextResponse.json({ error: "Missing required fields" }, { status: 400 });
  }

  const mode = getCheckoutMode();

  try {
    const order = await createOrderIntent({
      customerName,
      customerEmail,
      customerPhone,
      deliveryMethod,
      notes,
      checkoutMode: mode,
      initialStatus: mode === "hosted" ? "payment_pending" : "new",
      ...(items.length ? { items } : { productSlug, quantity }),
    });

    if (mode === "hosted") {
      return NextResponse.redirect(
        new URL(`/cart/thanks?mode=hosted&payment=paynow&order_id=${encodeURIComponent(order.id)}`, request.url),
        303,
      );
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create order intent" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(new URL(`/cart/thanks?mode=${encodeURIComponent(mode)}`, request.url), 303);
}
