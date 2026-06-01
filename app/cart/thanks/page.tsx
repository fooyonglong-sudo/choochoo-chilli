import Link from "next/link";
import { getCheckoutPlan, getCheckoutMode } from "@/lib/checkout";
import { buildPayNowReference } from "@/lib/paynow";

function resolveMode(value?: string, hasSessionId?: boolean) {
  if (hasSessionId) return "stripe";
  if (value === "hosted" || value === "bank-transfer" || value === "intent-only" || value === "stripe") {
    return value;
  }

  return getCheckoutMode();
}

export default async function CartThanksPage({
  searchParams,
}: {
  searchParams?: Promise<{ mode?: string; order_id?: string; payment?: string; session_id?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const mode = resolveMode(params.mode, Boolean(params.session_id));
  const plan = getCheckoutPlan(mode);
  const paymentState = params.payment ?? "";
  const orderReference = params.order_id ? buildPayNowReference(params.order_id) : "";

  const isStripe = mode === "stripe";

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">
          {isStripe ? "Payment received" : "Order request received"}
        </p>
        <h1 className="mt-2 font-display text-5xl tracking-tight">
          {isStripe
            ? "Thank you. Payment confirmed."
            : mode === "hosted"
              ? "Thanks. Your order request is in."
              : "Thanks. Your order request is in the queue."}
        </h1>
        <p className="mt-4 text-lg leading-8 text-surface-muted">
          {isStripe
            ? "Your order has been placed and payment received. We'll be in touch to confirm delivery or collection."
            : mode === "hosted"
              ? "No payment is needed now. We will contact you to confirm the order, delivery, and payment arrangement."
              : plan.summary}
        </p>
        {isStripe ? (
          <div className="mt-6 rounded-[1.5rem] bg-[#e8f5e9] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-green-700">Order confirmed</p>
            <p className="mt-2 text-sm leading-6 text-surface-muted">
              Payment processed securely by Stripe. You will receive an email confirmation shortly.
            </p>
          </div>
        ) : null}
        {orderReference || paymentState ? (
          <div className="mt-6 rounded-[1.5rem] bg-[#f8ede8] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Reference</p>
            {orderReference ? <p className="mt-2 font-semibold text-primary">{orderReference}</p> : null}
            {paymentState ? <p className="mt-2 text-sm text-surface-muted">Payment note: {paymentState}</p> : null}
          </div>
        ) : null}
        <div className="mt-6 rounded-[1.5rem] bg-[#f5e3dc] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Email confirmation</p>
          <p className="mt-2 text-sm leading-6 text-surface-muted">
            A confirmation record has been queued in the database. When email delivery is connected, this row becomes
            the outgoing message for the customer.
          </p>
        </div>
        <div className="mt-6 rounded-[1.5rem] bg-[#f8ede8] p-5">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Next step</p>
          <p className="mt-2 text-lg font-semibold text-primary">{plan.nextStep}</p>
        </div>
        <Link href="/products" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
          Back to products
        </Link>
      </div>
    </div>
  );
}
