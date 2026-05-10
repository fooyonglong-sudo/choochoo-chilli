import { NextResponse } from "next/server";
import { getStripe } from "@/lib/stripe";
import { query } from "@/lib/db";
import { recordAuditEvent } from "@/lib/trace";

export async function POST(request: Request) {
  const body = await request.text();
  const sig = request.headers.get("stripe-signature");
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET;

  if (!sig || !webhookSecret) {
    return NextResponse.json({ error: "Missing stripe-signature header or webhook secret" }, { status: 400 });
  }

  let event;
  try {
    const stripe = getStripe();
    event = stripe.webhooks.constructEvent(body, sig, webhookSecret);
  } catch {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object;
    const orderId = session.metadata?.order_id;

    if (orderId) {
      await query(
        `UPDATE orders
         SET status = 'paid',
             payment_status = 'paid',
             payment_reconciled_at = NOW(),
             updated_at = NOW()
         WHERE id = $1`,
        [orderId],
      );

      await recordAuditEvent({
        eventType: "order.payment_confirmed",
        source: "stripe_webhook",
        status: "success",
        summary: `Stripe payment confirmed for order ${orderId}`,
        payload: { order_id: orderId, stripe_session_id: session.id },
      });
    }
  }

  if (event.type === "checkout.session.expired") {
    const session = event.data.object;
    const orderId = session.metadata?.order_id;

    if (orderId) {
      await query(
        `UPDATE orders
         SET status = 'payment_failed',
             payment_status = 'failed',
             updated_at = NOW()
         WHERE id = $1`,
        [orderId],
      );
    }
  }

  return NextResponse.json({ received: true });
}
