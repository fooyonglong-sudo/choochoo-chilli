import { NextResponse } from "next/server";
import { createOrderIntent, getDeliveryRules } from "@/lib/chilli-data";
import { getCheckoutMode } from "@/lib/checkout";
import { isValidSingaporePhone, normalizeSingaporePhone } from "@/lib/phone";
import { getStripe } from "@/lib/stripe";

export async function POST(request: Request) {
  const form = await request.formData();
  const customerName = String(form.get("customer_name") ?? "").trim();
  const customerEmail = String(form.get("customer_email") ?? "").trim();
  const customerPhone = normalizeSingaporePhone(String(form.get("customer_phone") ?? "").trim());
  const deliveryMethod = String(form.get("delivery_method") ?? "delivery").trim();
  const deliveryRuleSlug = String(form.get("delivery_rule_slug") ?? "").trim();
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

  const mode = getCheckoutMode();

  try {
    const order = await createOrderIntent({
      customerName,
      customerEmail,
      customerPhone,
      deliveryMethod,
      notes,
      checkoutMode: mode,
      initialStatus: mode === "hosted" || mode === "stripe" ? "payment_pending" : "new",
      ...(items.length ? { items } : { productSlug, quantity }),
    });

    if (mode === "stripe") {
      const [products, deliveryRules] = await Promise.all([
        import("@/lib/chilli-data").then((m) => m.getProducts()),
        getDeliveryRules(),
      ]);
      const orderItems = items.length ? items : [{ productSlug, quantity }];

      const lineItems: {
        price_data: { currency: string; product_data: { name: string }; unit_amount: number };
        quantity: number;
      }[] = [];

      for (const orderItem of orderItems) {
        const product = products.find((p) => p.slug === orderItem.productSlug);
        if (product) {
          lineItems.push({
            price_data: {
              currency: "sgd",
              product_data: { name: product.name },
              unit_amount: Math.round(product.price * 100),
            },
            quantity: orderItem.quantity,
          });
        }
      }

      const rule = deliveryRules.find((r) => r.slug === deliveryRuleSlug || r.method === deliveryMethod);
      if (rule && Number(rule.fee) > 0) {
        lineItems.push({
          price_data: {
            currency: "sgd",
            product_data: { name: rule.title },
            unit_amount: Math.round(Number(rule.fee) * 100),
          },
          quantity: 1,
        });
      }

      const siteUrl = (process.env.CHILLI_SITE_URL ?? "http://localhost:3000").replace(/\/$/, "");
      const stripe = getStripe();
      const session = await stripe.checkout.sessions.create({
        payment_method_types: ["card", "paynow"],
        mode: "payment",
        line_items: lineItems,
        customer_email: customerEmail,
        metadata: { order_id: order.id, customer_phone: customerPhone },
        success_url: `${siteUrl}/cart/thanks?session_id={CHECKOUT_SESSION_ID}&order_id=${encodeURIComponent(order.id)}`,
        cancel_url: `${siteUrl}/cart`,
      });

      return NextResponse.redirect(session.url!, 303);
    }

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
