import Link from "next/link";
import { getCheckoutPlan, getCheckoutMode } from "@/lib/checkout";
import { buildPayNowReference, getPayNowConfig } from "@/lib/paynow";

function resolveMode(value?: string) {
  if (value === "hosted" || value === "bank-transfer" || value === "intent-only") {
    return value;
  }

  return getCheckoutMode();
}

export default async function CartThanksPage({
  searchParams,
}: {
  searchParams?: Promise<{ mode?: string; order_id?: string; payment?: string }>;
}) {
  const params = (await searchParams) ?? {};
  const mode = resolveMode(params.mode);
  const plan = getCheckoutPlan(mode);
  const payNow = mode === "hosted" ? getPayNowConfig() : null;
  const paymentState = params.payment ?? "";
  const orderReference = params.order_id ? buildPayNowReference(params.order_id) : "";

  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">
          {mode === "hosted" ? "PayNow / PayLah" : "Order intent saved"}
        </p>
        <h1 className="mt-2 font-display text-5xl tracking-tight">
          {mode === "hosted"
            ? "Thanks. Your PayNow payment is ready."
            : "Thanks. Your order request is in the queue."}
        </h1>
        <p className="mt-4 text-lg leading-8 text-surface-muted">
          {mode === "hosted"
            ? "Use the PayNow / PayLah instructions below, then send the payment screenshot if you want the order matched faster."
            : plan.summary}
        </p>
        {mode === "hosted" ? (
          <div className="mt-6 rounded-[1.5rem] bg-[#f8ede8] p-5">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">PayNow details</p>
            <div className="mt-3 grid gap-3 text-sm leading-6 text-surface-muted">
              <p>
                Merchant: <span className="font-semibold text-primary">{payNow?.merchantName ?? "ChooChoo Chilli"}</span>
              </p>
              {payNow?.merchantProxy ? (
                <p>
                  {payNow.proxyType.toUpperCase()}: <span className="font-semibold text-primary">{payNow.merchantProxy}</span>
                </p>
              ) : (
                <p>Configure `CHILLI_PAYNOW_PROXY` in `.env.local` to show the merchant PayNow identifier here.</p>
              )}
              <p>
                Reference: <span className="font-semibold text-primary">{orderReference || "generated after submit"}</span>
              </p>
              {paymentState ? <p>Payment note: {paymentState}</p> : null}
            </div>
            {payNow?.qrImageUrl ? (
              <div className="mt-4 overflow-hidden rounded-[1.25rem] bg-white p-3">
                <img
                  src={payNow.qrImageUrl}
                  alt="PayNow QR code"
                  className="h-auto w-full rounded-[1rem] object-contain"
                />
              </div>
            ) : null}
            <p className="mt-4 text-sm leading-6 text-surface-muted">
              Show the QR code or open your bank app, enter the amount, and include the reference so we can match the
              payment to your order.
            </p>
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
