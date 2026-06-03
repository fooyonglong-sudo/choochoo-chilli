"use client";

import { useState } from "react";
import { festiveBentoSets } from "@/lib/menu";
import { isValidSingaporePhone, normalizeSingaporePhone } from "@/lib/phone";
import { PostalAddressInput } from "@/components/postal-address-input";

const DIETARY_OPTIONS = [
  "No Seafood",
  "No Beef",
  "No Pork",
  "No Shellfish",
  "No Nuts",
  "Halal",
  "Vegetarian",
  "Gluten-free",
];

export function BentoEnquiryForm({
  bentoPrices,
  bentoMinimumOrders,
}: {
  bentoPrices: Record<string, string>;
  bentoMinimumOrders: Record<string, number>;
}) {
  const [step, setStep] = useState<1 | 2>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("9am – 11:59am");
  const [selections, setSelections] = useState<Record<string, number>>({});
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>([]);

  const totalQuantity = Object.values(selections).reduce((sum, qty) => sum + qty, 0);
  const selectedSummary = festiveBentoSets
    .filter((set) => (selections[set.slug] ?? 0) > 0)
    .map((set) => `${selections[set.slug]}x ${set.title}`)
    .join(", ");
  const minimumSummary = festiveBentoSets
    .filter((set) => (selections[set.slug] ?? 0) > 0)
    .map((set) => `${set.title}: minimum ${bentoMinimumOrders[set.slug] ?? set.minimumOrder}`)
    .join(", ");
  const minimumWarnings = festiveBentoSets
    .map((set) => {
      const quantity = selections[set.slug] ?? 0;
      const minimum = bentoMinimumOrders[set.slug] ?? set.minimumOrder;
      return quantity > 0 && quantity < minimum
        ? { slug: set.slug, title: set.title, quantity, minimum, remaining: minimum - quantity }
        : null;
    })
    .filter((warning): warning is { slug: string; title: string; quantity: number; minimum: number; remaining: number } =>
      Boolean(warning),
    );

  const syntheticEmail = `${customerPhone.replace(/\D+/g, "") || "lead"}@choochoochilli.local`;
  const submittedEmail = customerEmail.trim() || syntheticEmail;

  const compiledMessage = [
    `Phone: ${customerPhone || "Not specified"}`,
    `Bento selections: ${selectedSummary || "None"}`,
    `Total pax: ${totalQuantity}`,
    `Minimum orders: ${minimumSummary || "None selected"}`,
    `Delivery address: ${customerAddress || "Not specified"}`,
    `Delivery date: ${deliveryDate || "Not specified"} | Slot: ${deliverySlot}`,
    `Dietary restrictions: ${dietaryRestrictions.length ? dietaryRestrictions.join(", ") : "None"}`,
  ].join("\n");

  const step1Valid = Boolean(
    customerName &&
      isValidSingaporePhone(customerPhone) &&
      customerAddress &&
      deliveryDate &&
      totalQuantity >= 1 &&
      minimumWarnings.length === 0,
  );

  function setQty(slug: string, delta: number) {
    setSelections((prev) => {
      const current = prev[slug] ?? 0;
      const next = Math.max(0, current + delta);
      if (next === 0) {
        const { [slug]: _, ...rest } = prev;
        return rest;
      }
      return { ...prev, [slug]: next };
    });
  }

  function toggleDietary(item: string) {
    setDietaryRestrictions((prev) =>
      prev.includes(item) ? prev.filter((i) => i !== item) : [...prev, item],
    );
  }

  return (
    <form action="/api/enquiries" method="post" className="mt-8">
      <input type="hidden" name="customer_name" value={customerName} />
      <input type="hidden" name="customer_email" value={submittedEmail} />
      <input type="hidden" name="customer_phone" value={customerPhone} />
      <input type="hidden" name="event_date" value={deliveryDate} />
      <input type="hidden" name="guest_count" value={String(totalQuantity)} />
      <input type="hidden" name="service_type" value="Bento Delivery" />
      <input type="hidden" name="message" value={compiledMessage} />
      <input type="hidden" name="_return_to" value="/menu/thanks" />
      {festiveBentoSets.map((set) => (
        <input key={set.slug} type="hidden" name={`bento_qty_${set.slug}`} value={String(selections[set.slug] ?? 0)} />
      ))}

      <div className="mb-8 flex items-center gap-3">
        {([1, 2] as const).map((s) => (
          <div
            key={s}
            className={`flex h-8 w-8 items-center justify-center rounded-full text-sm font-semibold ${
              step === s
                ? "bg-primary text-white"
                : step > s
                  ? "bg-[#d9b8af] text-white"
                  : "bg-[#f0e2de] text-surface-muted"
            }`}
          >
            {s}
          </div>
        ))}
        <span className="ml-2 text-sm text-surface-muted">
          {step === 1 ? "Your order" : "Dietary restrictions (optional)"}
        </span>
      </div>

      {step === 1 && (
        <div className="grid gap-8 lg:grid-cols-[1fr_1fr]">
          <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Choose a set</p>
            <h2 className="mt-2 font-display text-3xl text-primary">Build your order</h2>
            <p className="mt-2 text-xs text-surface-muted">
              Mix and match sets. Each selected set must meet its own minimum order.
            </p>
            <div className="mt-6 grid gap-3">
              {festiveBentoSets.map((set) => {
                const qty = selections[set.slug] ?? 0;
                const minimum = bentoMinimumOrders[set.slug] ?? set.minimumOrder;
                const belowMinimum = qty > 0 && qty < minimum;
                return (
                  <div
                    key={set.slug}
                    className={[
                      "rounded-[1.5rem] border px-5 py-4 transition",
                      qty > 0
                        ? "border-primary bg-[#fbf4f1]"
                        : "border-[rgba(144,111,107,0.14)] bg-white",
                    ].join(" ")}
                  >
                    <div className="flex items-center justify-between gap-4">
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-primary">{set.title}</p>
                        <p className="mt-1 text-xs font-semibold text-primary">Minimum order: {minimum} sets</p>
                        <ul className="mt-2 grid gap-1 text-xs leading-5 text-surface-muted sm:grid-cols-2">
                          {set.items.map((item) => (
                            <li key={item} className="flex gap-2">
                              <span aria-hidden="true" className="text-primary">
                                •
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div className="flex shrink-0 items-center gap-3">
                        <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                          {bentoPrices[set.slug] ?? set.price}
                        </span>
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQty(set.slug, -1)}
                            disabled={qty === 0}
                            className="flex h-8 w-8 items-center justify-center rounded-full border border-[rgba(144,111,107,0.25)] bg-white text-primary disabled:opacity-30"
                          >
                            −
                          </button>
                          <span className="w-6 text-center text-sm font-semibold text-primary">{qty}</span>
                          <button
                            type="button"
                            onClick={() => setQty(set.slug, 1)}
                            className="flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white"
                          >
                            +
                          </button>
                        </div>
                      </div>
                    </div>
                    {belowMinimum ? (
                      <div className="mt-4 rounded-[1.25rem] border border-secondary/30 bg-[#fff3dd] px-4 py-3 text-sm font-semibold text-secondary">
                        ⚠️ Minimum {minimum} sets for {set.title}. Add {minimum - qty} more before proceeding.
                      </div>
                    ) : null}
                  </div>
                );
              })}
            </div>
            {totalQuantity > 0 && (
              <p className="mt-4 text-sm font-semibold text-primary">
                {totalQuantity} box{totalQuantity !== 1 ? "es" : ""} selected — {selectedSummary}
              </p>
            )}
            {minimumWarnings.length ? (
              <div className="mt-4 rounded-[1.5rem] border border-secondary/30 bg-[#fff3dd] px-4 py-3 text-sm font-semibold text-secondary">
                ⚠️ Please meet the minimum order before proceeding:
                <ul className="mt-2 list-disc space-y-1 pl-5">
                  {minimumWarnings.map((warning) => (
                    <li key={warning.slug}>
                      {warning.title}: minimum {warning.minimum} sets. Add {warning.remaining} more.
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </section>

          <section className="rounded-[2rem] bg-[#f5e3dc] p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Your details</p>
            <h2 className="mt-2 font-display text-3xl text-primary">Delivery information</h2>
            <div className="mt-6 grid gap-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <input
                  value={customerName}
                  onChange={(event) => setCustomerName(event.target.value)}
                  placeholder="Your name *"
                  className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                />
                <input
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(normalizeSingaporePhone(event.target.value))}
                  placeholder="Phone number *"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{8}"
                  maxLength={8}
                  className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                />
              </div>
              <p className="text-sm text-surface-muted">Use a Singapore 8-digit phone number.</p>

              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                  Email{" "}
                  <span className="font-normal normal-case tracking-normal text-surface-muted">
                    (optional) — For Confirmation &amp; Receipt
                  </span>
                </p>
                <input
                  value={customerEmail}
                  onChange={(e) => setCustomerEmail(e.target.value)}
                  placeholder="Email address"
                  type="email"
                  className="min-h-14 w-full rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                />
              </div>

              <div>
                <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                  Delivery address *
                </p>
                <PostalAddressInput onAddressChange={setCustomerAddress} required />
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                    Delivery date *
                  </p>
                  <input
                    value={deliveryDate}
                    onChange={(event) => setDeliveryDate(event.target.value)}
                    type="date"
                    className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                  />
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
            </div>
            <button
              type="button"
              disabled={!step1Valid}
              onClick={() => setStep(2)}
              className="mt-6 min-h-14 rounded-full bg-primary px-8 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Next: Dietary restrictions
            </button>
          </section>
        </div>
      )}

      {step === 2 && (
        <div className="rounded-[2rem] bg-[#f5e3dc] p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 2 — Optional</p>
          <h2 className="mt-2 font-display text-3xl text-primary">Any dietary restrictions?</h2>
          <p className="mt-3 text-sm leading-7 text-surface-muted">
            Skip and submit if there are none. Tick all that apply.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {DIETARY_OPTIONS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => toggleDietary(item)}
                className={[
                  "rounded-full border px-5 py-3 text-sm font-semibold transition",
                  dietaryRestrictions.includes(item)
                    ? "border-primary bg-primary text-white"
                    : "border-[rgba(144,111,107,0.22)] bg-white text-primary",
                ].join(" ")}
              >
                {item}
              </button>
            ))}
          </div>

          <div className="mt-6 rounded-[1.5rem] bg-white/75 p-4">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Order summary</p>
            <div className="mt-3 space-y-2 text-sm leading-6 text-surface-muted">
              <p>
                <span className="font-semibold text-primary">Sets:</span>{" "}
                {selectedSummary || "None"}
              </p>
              <p>
                <span className="font-semibold text-primary">Total boxes:</span> {totalQuantity}
              </p>
              <p>
                <span className="font-semibold text-primary">Delivery address:</span> {customerAddress}
              </p>
              <p>
                <span className="font-semibold text-primary">Delivery date:</span>{" "}
                {deliveryDate || "Not selected"}{deliveryDate ? ` | ${deliverySlot}` : ""}
              </p>
              <p>
                <span className="font-semibold text-primary">Phone:</span> {customerPhone}
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-8 text-base font-semibold text-primary"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={!step1Valid}
              className="min-h-14 rounded-full bg-primary px-8 text-base font-semibold text-white"
            >
              Send enquiry
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
