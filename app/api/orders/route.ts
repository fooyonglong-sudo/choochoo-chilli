import { NextResponse } from "next/server";
import { createOrderIntent, getProducts } from "@/lib/chilli-data";
import { isValidSingaporePhone, normalizeSingaporePhone } from "@/lib/phone";
import { siteRedirectUrl } from "@/lib/site-url";
import { sendOrderConfirmation } from "@/lib/email";

export async function POST(request: Request) {
  const form = await request.formData();
  const customerName = String(form.get("customer_name") ?? "").trim();
  const customerPhone = normalizeSingaporePhone(String(form.get("customer_phone") ?? "").trim());
  const customerEmail =
    String(form.get("customer_email") ?? "").trim() ||
    `${customerPhone || "lead"}@choochoochilli.local`;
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
  if (!isValidSingaporePhone(customerPhone)) {
    return NextResponse.json({ error: "Phone number must be 8 digits" }, { status: 400 });
  }

  const mode = "intent-only";
  const isRealEmail = !customerEmail.endsWith("@choochoochilli.local");

  try {
    const [order, allProducts] = await Promise.all([
      createOrderIntent({
        customerName,
        customerEmail,
        customerPhone,
        deliveryMethod,
        notes,
        checkoutMode: mode,
        initialStatus: "new",
        ...(items.length ? { items } : { productSlug, quantity }),
      }),
      isRealEmail ? getProducts() : Promise.resolve([] as Awaited<ReturnType<typeof getProducts>>),
    ]);

    if (isRealEmail && order?.orderNumber) {
      const orderItems = items.length ? items : productSlug ? [{ productSlug, quantity }] : [];
      const emailItems = orderItems.map((oi) => {
        const p = allProducts.find((pr) => pr.slug === oi.productSlug);
        return { productSlug: oi.productSlug, productName: p?.name ?? null, quantity: oi.quantity, unitPrice: p?.price ?? 0 };
      });
      const subtotal = emailItems.reduce((s, i) => s + i.unitPrice * i.quantity, 0);
      const deliveryFeeMatch = notes.match(/Delivery fee[:\s]+\$?([\d.]+)/i);
      const deliveryFeeAmount = deliveryFeeMatch ? Number(deliveryFeeMatch[1]) : 0;
      const deliveryDateStr = notes.match(/Delivery date[:\s]+(\d{4}-\d{2}-\d{2})/i)?.[1] ?? "";
      const deliverySlotMatch = notes.match(/Slot[:\s]+([^\n]+)/i)?.[1] ?? notes.match(/\d{1,2}[ap]m\s*[–-]\s*[\d:]+[ap]m/i)?.[0] ?? "";
      const addressMatch = notes.split("\n")[0];
      sendOrderConfirmation({
        orderNumber: order.orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        items: emailItems,
        deliveryMethod,
        deliveryAddress: deliveryMethod === "delivery" ? addressMatch : undefined,
        deliveryDate: deliveryDateStr,
        deliverySlot: deliverySlotMatch,
        totalAmount: subtotal + deliveryFeeAmount,
        paymentMode: "intent-only",
      }).catch(() => null);
    }
  } catch (error) {
    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unable to create order intent" },
      { status: 503 },
    );
  }

  return NextResponse.redirect(siteRedirectUrl(`/cart/thanks?mode=${encodeURIComponent(mode)}`), 303);
}
