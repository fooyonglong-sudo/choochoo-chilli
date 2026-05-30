"use client";

import { useMemo, useState } from "react";
import Image from "next/image";

import type { Product } from "@/lib/catalog";
import type { DeliveryRule } from "@/lib/delivery";
import { formatMoney } from "@/lib/delivery";
import { isValidSingaporePhone, normalizeSingaporePhone } from "@/lib/phone";
import { PostalAddressInput } from "@/components/postal-address-input";

const PAYLAH_URL = "https://www.dbs.com.sg/personal/mobile/paylink/index.html?tranRef=97iEvO7MLB";

type SelectedItem = {
  slug: string;
  quantity: number;
};

type CartCheckoutFlowProps = {
  products: Product[];
  deliveryRules: DeliveryRule[];
  initialItems?: SelectedItem[];
  siteSettings?: Record<string, string>;
};

export function CartCheckoutFlow({ products, deliveryRules, initialItems, siteSettings = {} }: CartCheckoutFlowProps) {
  const [step, setStep] = useState<1 | 2>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("9am – 11:59am");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryRule["method"]>(deliveryRules[0]?.method ?? "delivery");
  const [notes, setNotes] = useState("");
  const [paymentMethod, setPaymentMethod] = useState<"paylah" | "other">("paylah");
  const [pickupPointId, setPickupPointId] = useState("primary");
  const [items, setItems] = useState<SelectedItem[]>(
    () => initialItems ?? (products[0] ? [{ slug: products[0].slug, quantity: 1 }] : []),
  );

  const deliveryRule = useMemo(
    () => deliveryRules.find((rule) => rule.method === deliveryMethod) ?? deliveryRules[0],
    [deliveryMethod, deliveryRules],
  );

  const selectedProducts = useMemo(
    () =>
      items
        .map((item) => {
          const product = products.find((entry) => entry.slug === item.slug);
          return product ? { ...product, quantity: item.quantity } : null;
        })
        .filter((entry): entry is Product & { quantity: number } => Boolean(entry)),
    [items, products],
  );

  const availableSelections = selectedProducts.filter((product) => product.available);
  const unavailableSelections = selectedProducts.filter((product) => !product.available);
  const subtotal = availableSelections.reduce((total, product) => total + product.price * product.quantity, 0);
  const deliveryFee = Number(deliveryRule?.fee ?? 0);
  const total = subtotal + deliveryFee;
  const meetsMinimum = subtotal >= Number(deliveryRule?.minOrder ?? 0);
  const submissionItems = availableSelections.map((item) => ({ productSlug: item.slug, quantity: item.quantity }));
  const pickupOptions = useMemo(() => {
    const options: Array<{ id: string; label: string; address: string; times: string }> = [];

    const primaryLabel = siteSettings.pickup_primary_name?.trim() || "Main pickup point";
    const primaryAddress = siteSettings.pickup_primary_address?.trim() || "";
    const primaryTimes = siteSettings.pickup_primary_times?.trim() || "";
    options.push({ id: "primary", label: primaryLabel, address: primaryAddress, times: primaryTimes });

    if (siteSettings.pickup_secondary_enabled === "true") {
      options.push({
        id: "secondary",
        label: siteSettings.pickup_secondary_name?.trim() || "Second pickup point",
        address: siteSettings.pickup_secondary_address?.trim() || "",
        times: siteSettings.pickup_secondary_times?.trim() || "",
      });
    }

    return options;
  }, [siteSettings]);
  const selectedPickupPoint = pickupOptions.find((option) => option.id === pickupPointId) ?? pickupOptions[0];
  const minDeliveryDate = useMemo(() => {
    const d = new Date();
    d.setDate(d.getDate() + 7);
    return d.toISOString().split("T")[0];
  }, []);

  const compiledNotes =
    deliveryMethod === "self-collection"
      ? [
          notes.trim(),
          selectedPickupPoint ? `Pickup point: ${selectedPickupPoint.label}` : null,
          selectedPickupPoint?.address ? `Pickup address: ${selectedPickupPoint.address}` : null,
          selectedPickupPoint?.times ? `Pickup timing: ${selectedPickupPoint.times}` : null,
        ]
          .filter(Boolean)
          .join("\n")
      : [
          deliveryAddress,
          deliveryDate ? `Delivery date: ${deliveryDate} | Slot: ${deliverySlot}` : "",
          notes.trim(),
        ]
          .filter(Boolean)
          .join("\n");
  const submitDisabled =
    !submissionItems.length ||
    !customerName ||
    !isValidSingaporePhone(customerPhone) ||
    !meetsMinimum ||
    (deliveryMethod === "delivery" && (!deliveryAddress || !deliveryDate));

  function updateQuantity(slug: string, quantity: number) {
    setItems((current) => current.map((item) => (item.slug === slug ? { ...item, quantity } : item)).filter((item) => item.quantity > 0));
  }

  function addProduct(slug: string) {
    const product = products.find((entry) => entry.slug === slug);
    if (!product || !product.available) {
      return;
    }

    setItems((current) => {
      const existing = current.find((item) => item.slug === slug);
      if (existing) {
        return current.map((item) => (item.slug === slug ? { ...item, quantity: item.quantity + 1 } : item));
      }

      return [...current, { slug, quantity: 1 }];
    });
  }

  function removeProduct(slug: string) {
    setItems((current) => current.filter((item) => item.slug !== slug));
  }

  return (
    <form action="/api/orders" method="post" className="mt-8 grid gap-6 lg:grid-cols-[1.05fr_0.95fr]">
      <input type="hidden" name="items" value={JSON.stringify(submissionItems)} />
      <input type="hidden" name="customer_name" value={customerName} />
      <input type="hidden" name="customer_email" value={customerEmail} />
      <input type="hidden" name="customer_phone" value={customerPhone} />
      <input type="hidden" name="delivery_method" value={deliveryMethod} />
      <input type="hidden" name="delivery_rule_slug" value={deliveryRule?.slug ?? ""} />
      <input type="hidden" name="notes" value={compiledNotes} />
      <input type="hidden" name="payment_mode" value={paymentMethod === "paylah" ? "paylah" : "intent-only"} />

      <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
        <div className="flex items-center justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 1</p>
            <h2 className="mt-2 font-display text-3xl text-primary">Build the basket</h2>
          </div>
          <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-xs font-semibold uppercase tracking-[0.2em] text-primary">
            {items.length} item{items.length === 1 ? "" : "s"}
          </span>
        </div>
        <div className="mt-6 grid gap-4">
          {products.map((product) => {
            const selected = items.find((item) => item.slug === product.slug);
            const soldOut = !product.available;
            return (
              <article key={product.slug} className="rounded-[1.5rem] border border-[rgba(144,111,107,0.14)] p-4 transition hover:border-[rgba(144,111,107,0.3)]">
                <div className="overflow-hidden rounded-[1.25rem] bg-[#fff8f4]">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-44 w-full object-contain p-3"
                    />
                  ) : (
                    <div className={`flex h-44 items-end bg-gradient-to-br ${product.palette} p-4`}>
                      <p className="text-sm font-semibold uppercase tracking-[0.28em] text-white/80">{product.badge}</p>
                    </div>
                  )}
                </div>
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{product.collection}</p>
                    <h3 className="mt-2 text-2xl font-black tracking-tight text-primary">{product.name}</h3>
                    <p className="mt-2 text-sm leading-6 text-surface-muted">{product.description}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold uppercase tracking-[0.25em] text-secondary">{product.badge}</p>
                    <p className="mt-2 text-2xl font-black text-primary">{formatMoney(product.price)}</p>
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap items-center gap-3">
                  <button
                    type="button"
                    onClick={() => addProduct(product.slug)}
                    disabled={soldOut}
                    className="min-h-14 rounded-full bg-primary px-5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {soldOut ? "Unavailable" : "Add to basket"}
                  </button>
                  {selected ? (
                    <>
                      <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(144,111,107,0.18)] bg-[#fbf4f1] px-3 py-2">
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.slug, Math.max(1, selected.quantity - 1))}
                          disabled={soldOut}
                          className="min-h-10 rounded-full bg-white px-4 text-base font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          -
                        </button>
                        <span className="min-w-8 text-center text-base font-semibold text-primary">{selected.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(product.slug, selected.quantity + 1)}
                          disabled={soldOut}
                          className="min-h-10 rounded-full bg-white px-4 text-base font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          +
                        </button>
                      </div>
                      <button type="button" onClick={() => removeProduct(product.slug)} className="text-sm font-semibold text-surface-muted">
                        Remove
                      </button>
                    </>
                  ) : null}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      <section className="grid gap-6">
        <div className="rounded-[2rem] bg-[#f5e3dc] p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 2</p>
          <h2 className="mt-2 font-display text-3xl text-primary">{step === 1 ? "Review before sending" : "Submit order"}</h2>
          <p className="mt-3 text-sm leading-7 text-surface-muted">
            Pick the basket first, then confirm the details. The checkout stays short and easy to read.
          </p>
          <div className="mt-6 grid gap-4">
            <input
              name="customer_name_input"
              value={customerName}
              onChange={(event) => setCustomerName(event.target.value)}
              placeholder="Your name"
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            />
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                Email{" "}
                <span className="font-normal normal-case tracking-normal text-surface-muted">
                  (optional) — For Confirmation &amp; Receipt
                </span>
              </p>
              <input
                name="customer_email_input"
                value={customerEmail}
                onChange={(event) => setCustomerEmail(event.target.value)}
                placeholder="Email address"
                type="email"
                className="min-h-14 w-full rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
              />
            </div>
            <input
              name="customer_phone_input"
              value={customerPhone}
              onChange={(event) => setCustomerPhone(normalizeSingaporePhone(event.target.value))}
              placeholder="Handphone number (e.g. 91234567)"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{8}"
              maxLength={8}
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            />
            <p className="text-sm text-surface-muted">Use a Singapore 8-digit phone number.</p>
            <select
              name="delivery_method_input"
              value={deliveryMethod}
              onChange={(event) => setDeliveryMethod(event.target.value as DeliveryRule["method"])}
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            >
              {deliveryRules.map((rule) => (
                <option key={rule.slug} value={rule.method}>
                  {rule.title} ({formatMoney(rule.fee)})
                </option>
              ))}
            </select>

            {deliveryMethod === "delivery" ? (
              <>
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                    Delivery address *
                  </p>
                  <PostalAddressInput onAddressChange={setDeliveryAddress} required />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                      Delivery date *
                    </p>
                    <input
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      type="date"
                      min={minDeliveryDate}
                      className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                    />
                    <p className="mt-1.5 text-xs text-surface-muted">Minimum 1 week lead time.</p>
                  </div>
                  <div>
                    <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                      Time slot *
                    </p>
                    <select
                      value={deliverySlot}
                      onChange={(e) => setDeliverySlot(e.target.value)}
                      className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                    >
                      <option>9am – 11:59am</option>
                      <option>12pm – 2:59pm</option>
                      <option>3pm – 5:59pm</option>
                      <option>6pm – 8:59pm</option>
                      <option>9pm – 12am</option>
                    </select>
                  </div>
                </div>
              </>
            ) : null}

            <textarea
              name="notes_input"
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              rows={4}
              placeholder="Special instructions or additional notes"
              className="rounded-[1.5rem] border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            />
            {deliveryMethod === "self-collection" ? (
              <div className="rounded-[1.5rem] bg-white/70 p-4">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Pickup point</p>
                <div className="mt-3 grid gap-3">
                  <select
                    value={pickupPointId}
                    onChange={(event) => setPickupPointId(event.target.value)}
                    className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                  >
                    {pickupOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {selectedPickupPoint ? (
                    <div className="rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] px-4 py-3 text-sm text-surface-muted">
                      <p className="font-semibold text-primary">{selectedPickupPoint.label}</p>
                      {selectedPickupPoint.address ? <p className="mt-1 whitespace-pre-line">{selectedPickupPoint.address}</p> : null}
                      {selectedPickupPoint.times ? <p className="mt-2">Collection time: {selectedPickupPoint.times}</p> : null}
                    </div>
                  ) : null}
                </div>
              </div>
            ) : null}
          </div>

          <div className="mt-6 rounded-[1.5rem] bg-white/70 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Delivery</p>
            <div className="mt-2 flex items-start justify-between gap-4">
              <div>
                <p className="text-lg font-bold text-primary">{deliveryRule?.title ?? "Delivery"}</p>
                <p className="mt-1 text-sm leading-6 text-surface-muted">{deliveryRule?.description ?? ""}</p>
              </div>
              <p className="text-lg font-black text-primary">{formatMoney(deliveryFee)}</p>
            </div>
            {deliveryRule ? (
              <p className="mt-2 text-xs uppercase tracking-[0.22em] text-secondary">
                Minimum order {formatMoney(deliveryRule.minOrder)}
              </p>
            ) : null}
          </div>
        </div>

        {/* Payment method selection */}
        <div className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Payment</p>
          <h3 className="mt-2 font-display text-3xl text-primary">How to pay</h3>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPaymentMethod("paylah")}
              className={`rounded-[1.5rem] border-2 p-4 text-left transition ${
                paymentMethod === "paylah"
                  ? "border-primary bg-[#f5e3dc]"
                  : "border-[rgba(144,111,107,0.2)] bg-white"
              }`}
            >
              <p className="font-semibold text-primary">Pay via PayLah / PayNow</p>
              <p className="mt-1 text-sm text-surface-muted">DBS PayLah or any PayNow-enabled bank app</p>
            </button>
            <button
              type="button"
              onClick={() => setPaymentMethod("other")}
              className={`rounded-[1.5rem] border-2 p-4 text-left transition ${
                paymentMethod === "other"
                  ? "border-primary bg-[#f5e3dc]"
                  : "border-[rgba(144,111,107,0.2)] bg-white"
              }`}
            >
              <p className="font-semibold text-primary">Pay later / Other</p>
              <p className="mt-1 text-sm text-surface-muted">We'll contact you to arrange payment</p>
            </button>
          </div>

          {paymentMethod === "paylah" && (
            <div className="mt-4 rounded-[1.5rem] border border-[rgba(144,111,107,0.18)] bg-[#faf3ef] p-5">
              <p className="font-semibold text-primary">DBS PayLah / PayNow</p>
              <p className="mt-2 text-sm leading-6 text-surface-muted">
                Scan the QR code below, or click the PayLink button to pay on your phone. After payment, take a screenshot of your receipt and WhatsApp or Telegram it to us.
              </p>
              <div className="mt-4 flex flex-wrap items-start gap-6">
                <div className="shrink-0">
                  <Image
                    src="/paynow/paylah-qr.jpg"
                    alt="DBS PayLah QR code"
                    width={160}
                    height={160}
                    className="rounded-[1rem] border border-[rgba(144,111,107,0.18)] bg-white p-2"
                  />
                  <p className="mt-2 text-center text-xs text-surface-muted">Scan to pay</p>
                </div>
                <div className="flex-1 space-y-3">
                  <a
                    href={PAYLAH_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-12 items-center rounded-full bg-[#d22d2d] px-6 py-3 text-sm font-semibold text-white"
                  >
                    Pay via DBS PayLink
                  </a>
                  <p className="text-xs leading-5 text-surface-muted">
                    After payment, please send your receipt screenshot via WhatsApp or Telegram so we can confirm your order.
                  </p>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Review</p>
              <h3 className="mt-2 font-display text-3xl text-primary">Basket summary</h3>
            </div>
            <div className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold text-primary">{formatMoney(total)}</div>
          </div>
          <div className="mt-5 space-y-3">
            {selectedProducts.length ? (
              selectedProducts.map((product) => (
                <div key={product.slug} className="flex items-center gap-4 rounded-[1.25rem] border border-[rgba(144,111,107,0.12)] px-4 py-3">
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      loading="lazy"
                      decoding="async"
                      className="h-16 w-16 shrink-0 rounded-[1rem] bg-[#fff8f4] object-contain p-1"
                    />
                  ) : (
                    <div className={`h-16 w-16 shrink-0 rounded-[1rem] bg-gradient-to-br ${product.palette}`} />
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="font-semibold text-primary">{product.name}</p>
                      {!product.available ? (
                        <span className="rounded-full bg-[#f6ebe8] px-2 py-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-secondary">
                          unavailable
                        </span>
                      ) : null}
                    </div>
                    <p className="text-sm text-surface-muted">
                      {product.quantity} × {formatMoney(product.price)}
                    </p>
                  </div>
                  <p className="ml-auto font-semibold text-primary">
                    {product.available ? formatMoney(product.price * product.quantity) : "not included"}
                  </p>
                </div>
              ))
            ) : (
              <p className="rounded-[1.25rem] border border-dashed border-[rgba(144,111,107,0.18)] px-4 py-6 text-sm text-surface-muted">
                No items selected yet.
              </p>
            )}
          </div>

          {unavailableSelections.length ? (
            <div className="mt-5 rounded-[1.25rem] border border-[#e5c7be] bg-[#fbf0eb] px-4 py-3 text-sm text-primary">
              {unavailableSelections.length} selected item{unavailableSelections.length === 1 ? "" : "s"} are currently unavailable and
              will be excluded from the order until stock returns.
            </div>
          ) : null}

          {!meetsMinimum && deliveryRule ? (
            <div className="mt-5 rounded-[1.25rem] border border-[#e5c7be] bg-[#fbf0eb] px-4 py-3 text-sm text-primary">
              Add {formatMoney(Number(deliveryRule.minOrder) - subtotal)} more to meet the minimum for {deliveryRule.title}.
            </div>
          ) : null}

          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 text-base font-semibold text-primary"
            >
              Back to basket
            </button>
            <button
              type="submit"
              disabled={submitDisabled}
              className="min-h-14 rounded-full bg-primary px-5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
              onClick={() => setStep(2)}
            >
              Submit order
            </button>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            {step === 1 ? (
              <button
                type="button"
                onClick={() => setStep(2)}
                className="min-h-14 rounded-full bg-[#f8ede8] px-5 text-base font-semibold text-primary"
              >
                Continue to review
              </button>
            ) : null}
          </div>
        </div>
      </section>
    </form>
  );
}
