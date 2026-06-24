"use client";

import { useEffect, useMemo, useState } from "react";

import type { Product } from "@/lib/catalog";
import type { DeliveryRule } from "@/lib/delivery";
import { formatMoney } from "@/lib/delivery";
import { isValidSingaporePhone, normalizeSingaporePhone } from "@/lib/phone";
import { PostalAddressInput } from "@/components/postal-address-input";

type SelectedItem = {
  slug: string;
  quantity: number;
};

type CheckoutStep = 1 | 2 | 3;

type CartCheckoutFlowProps = {
  products: Product[];
  deliveryRules: DeliveryRule[];
  initialItems?: SelectedItem[];
  siteSettings?: Record<string, string>;
  shouldCleanAddParam?: boolean;
};

const stepLabels: Record<CheckoutStep, string> = {
  1: "Basket",
  2: "Details",
  3: "Review",
};

export function CartCheckoutFlow({
  products,
  deliveryRules,
  initialItems,
  siteSettings = {},
  shouldCleanAddParam = false,
}: CartCheckoutFlowProps) {
  const [step, setStep] = useState<CheckoutStep>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [deliveryAddress, setDeliveryAddress] = useState("");
  const [deliveryDate, setDeliveryDate] = useState("");
  const [deliverySlot, setDeliverySlot] = useState("9am - 11:59am");
  const [deliveryMethod, setDeliveryMethod] = useState<DeliveryRule["method"] | "">("");
  const [notes, setNotes] = useState("");
  const [pickupPointId, setPickupPointId] = useState("edgedale");
  const [items, setItems] = useState<SelectedItem[]>(() => initialItems ?? []);

  useEffect(() => {
    if (!shouldCleanAddParam || typeof window === "undefined") return;
    const url = new URL(window.location.href);
    if (!url.searchParams.has("add")) return;
    url.searchParams.delete("add");
    window.history.replaceState({}, "", `${url.pathname}${url.search}${url.hash}`);
  }, [shouldCleanAddParam]);

  const deliveryRule = useMemo(
    () => (deliveryMethod ? deliveryRules.find((rule) => rule.method === deliveryMethod) : undefined),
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
  const deliveryFee = deliveryMethod === "delivery" ? Number(deliveryRule?.fee ?? 0) : 0;
  const minimumOrder = deliveryMethod === "delivery" ? Number(deliveryRule?.minOrder ?? 0) : 0;
  const total = subtotal + deliveryFee;
  const itemCount = availableSelections.reduce((count, product) => count + product.quantity, 0);
  const meetsMinimum = subtotal >= minimumOrder;
  const amountToMinimum = Math.max(minimumOrder - subtotal, 0);
  const submissionItems = availableSelections.map((item) => ({ productSlug: item.slug, quantity: item.quantity }));
  const submittedEmail = customerEmail.trim() || `${customerPhone || "lead"}@choochoochilli.local`;

  const pickupOptions = useMemo(() => {
    const configuredPrimaryName = siteSettings.pickup_primary_name?.trim();
    const configuredPrimaryAddress = siteSettings.pickup_primary_address?.trim();
    const configuredPrimaryTimes = siteSettings.pickup_primary_times?.trim();
    const options: Array<{ id: string; label: string; address: string; times: string }> = [
      {
        id: "edgedale",
        label: configuredPrimaryName && configuredPrimaryName !== "Main pickup point" ? configuredPrimaryName : "Blk 133 EdgeDale Plains",
        address: configuredPrimaryAddress || "Blk 133 EdgeDale Plains, Singapore 820133",
        times: configuredPrimaryTimes || "Timing to be confirmed by WhatsApp",
      },
      {
        id: "northshore",
        label: "Blk 433B Northshore Drive",
        address: "Blk 433B Northshore Drive",
        times: "Timing to be confirmed by WhatsApp",
      },
      {
        id: "punggol-coast",
        label: "Punggol Coast MRT Station",
        address: "Punggol Coast MRT Station",
        times: "Timing to be confirmed by WhatsApp",
      },
    ];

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

  const basketValid = submissionItems.length > 0 && Boolean(deliveryMethod) && meetsMinimum;
  const detailsValid = Boolean(
    customerName &&
      isValidSingaporePhone(customerPhone) &&
      (deliveryMethod !== "delivery" || (deliveryAddress && deliveryDate)),
  );
  const submitDisabled = !basketValid || !detailsValid;

  function updateQuantity(slug: string, quantity: number) {
    const product = products.find((entry) => entry.slug === slug);
    const maxQuantity = Math.max(Number(product?.stockQuantity ?? 0), 0);
    const nextQuantity = Math.min(quantity, maxQuantity);

    setItems((current) =>
      current
        .map((item) => (item.slug === slug ? { ...item, quantity: nextQuantity } : item))
        .filter((item) => item.quantity > 0),
    );
  }

  function addProduct(slug: string) {
    const product = products.find((entry) => entry.slug === slug);
    if (!product || !product.available) return;

    setItems((current) => {
      const existing = current.find((item) => item.slug === slug);
      if (existing) {
        return current.map((item) =>
          item.slug === slug
            ? { ...item, quantity: Math.min(item.quantity + 1, product.stockQuantity) }
            : item,
        );
      }
      return [...current, { slug, quantity: 1 }];
    });
  }

  function removeProduct(slug: string) {
    setItems((current) => current.filter((item) => item.slug !== slug));
  }

  function goToStep(nextStep: CheckoutStep) {
    setStep(nextStep);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  return (
    <form action="/api/orders" method="post" className="mt-8">
      <input type="hidden" name="items" value={JSON.stringify(submissionItems)} />
      <input type="hidden" name="customer_name" value={customerName} />
      <input type="hidden" name="customer_email" value={submittedEmail} />
      <input type="hidden" name="customer_phone" value={customerPhone} />
      <input type="hidden" name="delivery_method" value={deliveryMethod} />
      <input type="hidden" name="delivery_rule_slug" value={deliveryRule?.slug ?? ""} />
      <input type="hidden" name="notes" value={compiledNotes} />

      <div className="mb-6 rounded-[2rem] bg-white p-4 shadow-sm">
        <div className="grid gap-3 sm:grid-cols-3">
          {([1, 2, 3] as const).map((s) => {
            const active = step === s;
            const done = step > s;
            return (
              <button
                key={s}
                type="button"
                onClick={() => {
                  if (s === 1 || (s === 2 && basketValid) || (s === 3 && basketValid && detailsValid)) {
                    goToStep(s);
                  }
                }}
                className={`min-h-14 rounded-full px-4 text-left text-sm font-semibold transition ${
                  active
                    ? "bg-primary text-white"
                    : done
                      ? "bg-[#f5e3dc] text-primary"
                      : "bg-[#fbf4f1] text-surface-muted"
                }`}
              >
                Step {s}: {stepLabels[s]}
              </button>
            );
          })}
        </div>
      </div>

      {step === 1 ? (
        <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 1</p>
              <h2 className="mt-2 font-display text-3xl text-primary">Choose pickup or delivery</h2>
              <p className="mt-2 text-sm leading-6 text-surface-muted">
                Choose how to receive your order, then add jars. Delivery needs a minimum spend of{" "}
                {formatMoney(Number(deliveryRules.find((rule) => rule.method === "delivery")?.minOrder ?? 35))}. Payment is not required now.
              </p>
            </div>
            <SummaryPill label="Subtotal" value={formatMoney(subtotal)} />
          </div>

          <div className="mt-6 grid gap-4 lg:grid-cols-[minmax(0,1fr)_22rem] lg:items-start">
            <div className={`grid gap-3 rounded-[1.5rem] p-4 lg:col-span-2 ${deliveryMethod ? "bg-[#fbf4f1]" : "border-2 border-primary bg-[#fff4ec]"}`}>
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Required first step</p>
                <p className="mt-1 text-base font-black text-primary">Choose delivery or self-collection before checkout.</p>
                {!deliveryMethod ? (
                  <p className="mt-1 rounded-[1rem] bg-white px-3 py-2 text-sm font-semibold text-primary">
                    You have not selected how you want to receive your order yet. Tap one option below.
                  </p>
                ) : null}
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                {deliveryRules.map((rule) => {
                  const active = deliveryMethod === rule.method;
                  return (
                    <button
                      key={rule.slug}
                      type="button"
                      onClick={() => setDeliveryMethod(rule.method)}
                      className={`rounded-[1.25rem] border px-4 py-4 text-left transition ${
                        active
                          ? "border-primary bg-white text-primary shadow-sm"
                          : "border-[rgba(144,111,107,0.14)] bg-white/70 text-surface-muted"
                      }`}
                    >
                      <p className="text-lg font-black">{rule.title}</p>
                      <p className="mt-1 text-sm leading-6">{rule.description}</p>
                      <p className="mt-3 text-sm font-semibold text-secondary">
                        {rule.fee > 0 ? `${formatMoney(rule.fee)} fee` : "Free"} · minimum {formatMoney(rule.minOrder)}
                      </p>
                    </button>
                  );
                })}
              </div>

              {deliveryMethod === "self-collection" ? (
                <div className="rounded-[1.25rem] bg-white px-4 py-4">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Pickup point</p>
                  <select
                    value={pickupPointId}
                    onChange={(event) => setPickupPointId(event.target.value)}
                    className="mt-3 min-h-14 w-full rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                  >
                    {pickupOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                  {selectedPickupPoint ? (
                    <div className="mt-3 rounded-[1rem] border border-[rgba(144,111,107,0.14)] px-4 py-3 text-sm text-surface-muted">
                      <p className="font-semibold text-primary">{selectedPickupPoint.label}</p>
                      <p className="mt-1 whitespace-pre-line">{selectedPickupPoint.address}</p>
                      <p className="mt-2">{selectedPickupPoint.times}</p>
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            <div className="grid gap-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Choose jars</p>
                <h3 className="mt-1 font-display text-2xl text-primary">Add items to basket</h3>
              </div>
              {deliveryMethod === "delivery" ? (
                <p className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold text-primary">
                  Delivery minimum: {formatMoney(minimumOrder)}
                </p>
              ) : null}
            </div>

            {products.map((product) => {
              const selected = items.find((item) => item.slug === product.slug);
              const soldOut = !product.available;
              const atStockLimit = Boolean(selected && selected.quantity >= product.stockQuantity);
              return (
                <article key={product.slug} className="grid gap-4 rounded-[1.5rem] border border-[rgba(144,111,107,0.14)] p-4 sm:grid-cols-[8rem_1fr_auto] sm:items-center">
                  <div className="overflow-hidden rounded-[1.25rem] bg-[#fff8f4]">
                    {product.image ? (
                      <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="h-32 w-full object-contain p-2" />
                    ) : (
                      <div className={`h-32 bg-gradient-to-br ${product.palette}`} />
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{product.collection}</p>
                    <h3 className="mt-1 text-2xl font-black tracking-tight text-primary">{product.name}</h3>
                    <p className="mt-1 text-sm leading-6 text-surface-muted">{product.description}</p>
                    <p className="mt-2 text-lg font-black text-primary">{formatMoney(product.price)}</p>
                    <p className="mt-1 text-xs font-semibold text-surface-muted">
                      {soldOut ? "Sold out" : `${product.stockQuantity} available`}
                    </p>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 sm:justify-end">
                    {selected ? (
                      <>
                        <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(144,111,107,0.18)] bg-[#fbf4f1] px-3 py-2">
                          <button type="button" onClick={() => updateQuantity(product.slug, selected.quantity - 1)} className="min-h-10 rounded-full bg-white px-4 text-base font-semibold text-primary">
                            -
                          </button>
                          <span className="min-w-8 text-center text-base font-semibold text-primary">{selected.quantity}</span>
                          <button type="button" onClick={() => updateQuantity(product.slug, selected.quantity + 1)} disabled={atStockLimit} className="min-h-10 rounded-full bg-white px-4 text-base font-semibold text-primary disabled:cursor-not-allowed disabled:opacity-40">
                            +
                          </button>
                        </div>
                        {atStockLimit ? (
                          <p className="text-xs font-semibold text-secondary">Max stock selected</p>
                        ) : null}
                        <button type="button" onClick={() => removeProduct(product.slug)} className="text-sm font-semibold text-surface-muted">
                          Remove
                        </button>
                      </>
                    ) : (
                      <button type="button" onClick={() => addProduct(product.slug)} disabled={soldOut} className="min-h-14 rounded-full bg-primary px-5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
                        {soldOut ? "Unavailable" : "Add"}
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>

            </div>

            <DesktopStickyOrderSummary
              itemCount={itemCount}
              subtotal={subtotal}
              deliveryFee={deliveryFee}
              total={total}
              deliveryMethod={deliveryMethod}
              deliveryTitle={deliveryRule?.title ?? "Delivery"}
              pickupLabel={selectedPickupPoint?.label ?? "Self-collection"}
              basketValid={basketValid}
              onContinue={() => goToStep(2)}
            />


          {!meetsMinimum && deliveryMethod === "delivery" && deliveryRule ? (
            <Notice>
              Delivery needs a minimum order of {formatMoney(minimumOrder)}. Add {formatMoney(amountToMinimum)} more, or choose self-collection.
            </Notice>
          ) : null}

          {!deliveryMethod ? <Notice>Please choose delivery or self-collection before continuing.</Notice> : null}

          <StepActions>
            <button type="button" disabled={!basketValid} onClick={() => goToStep(2)} className="min-h-14 rounded-full bg-primary px-6 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              Continue to details
            </button>
          </StepActions>
        </section>
      ) : null}

      {step === 2 ? (
        <section className="rounded-[2rem] bg-[#f5e3dc] p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 2</p>
          <h2 className="mt-2 font-display text-3xl text-primary">Contact details</h2>
          <p className="mt-2 text-sm leading-6 text-surface-muted">No payment needed. We will confirm your order by WhatsApp.</p>

          <div className="mt-6 grid gap-4">
            <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Your name *" className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none" />
            <input
              value={customerPhone}
              onChange={(event) => setCustomerPhone(normalizeSingaporePhone(event.target.value))}
              placeholder="Handphone number e.g. 91234567 *"
              type="tel"
              inputMode="numeric"
              pattern="[0-9]{8}"
              maxLength={8}
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
            />
            <input value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} placeholder="Email address (optional)" type="email" className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none" />

            {deliveryMethod === "delivery" ? (
              <>
                <div>
                  <p className="mb-3 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Delivery address *</p>
                  <PostalAddressInput onAddressChange={setDeliveryAddress} required />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="grid gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Delivery date *</span>
                    <input value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} type="date" min={minDeliveryDate} className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none" />
                    <span className="text-xs text-surface-muted">Minimum 1 week lead time.</span>
                  </label>
                  <label className="grid gap-2">
                    <span className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Time slot *</span>
                    <select value={deliverySlot} onChange={(e) => setDeliverySlot(e.target.value)} className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none">
                      <option>9am - 11:59am</option>
                      <option>12pm - 2:59pm</option>
                      <option>3pm - 5:59pm</option>
                      <option>6pm - 8:59pm</option>
                      <option>9pm - 12am</option>
                    </select>
                  </label>
                </div>
              </>
            ) : null}

            {deliveryMethod === "self-collection" && selectedPickupPoint ? (
              <div className="rounded-[1.5rem] bg-white/70 p-4 text-sm leading-6 text-surface-muted">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Pickup selected in Step 1</p>
                <p className="mt-2 font-semibold text-primary">{selectedPickupPoint.label}</p>
                <p>{selectedPickupPoint.address}</p>
                <p>{selectedPickupPoint.times}</p>
              </div>
            ) : null}

            <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={4} placeholder="Special instructions or additional notes" className="rounded-[1.5rem] border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none" />
          </div>

          <StepActions>
            <button type="button" onClick={() => goToStep(1)} className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-6 text-base font-semibold text-primary">
              Back
            </button>
            <button type="button" disabled={!detailsValid} onClick={() => goToStep(3)} className="min-h-14 rounded-full bg-primary px-6 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              Continue to review
            </button>
          </StepActions>
        </section>
      ) : null}

      {step === 3 ? (
        <section className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 3</p>
          <h2 className="mt-2 font-display text-3xl text-primary">Review and send order</h2>
          <p className="mt-2 text-sm leading-6 text-surface-muted">Your order will be saved first. We will contact you to confirm payment and delivery.</p>

          <div className="mt-6 grid gap-4 lg:grid-cols-[1fr_0.8fr]">
            <div className="space-y-3">
              {selectedProducts.map((product) => (
                <div key={product.slug} className="grid gap-4 rounded-[1.25rem] border border-[rgba(144,111,107,0.12)] px-4 py-3 sm:grid-cols-[4rem_1fr_auto] sm:items-center">
                  {product.image ? (
                    <img src={product.image} alt={product.name} loading="lazy" decoding="async" className="h-16 w-16 shrink-0 rounded-[1rem] bg-[#fff8f4] object-contain p-1" />
                  ) : (
                    <div className={`h-16 w-16 shrink-0 rounded-[1rem] bg-gradient-to-br ${product.palette}`} />
                  )}
                  <div>
                    <p className="font-semibold text-primary">{product.name}</p>
                    <p className="text-sm text-surface-muted">{product.quantity} x {formatMoney(product.price)}</p>
                    <p className="mt-1 text-sm font-semibold text-primary">{product.available ? formatMoney(product.price * product.quantity) : "not included"}</p>
                  </div>
                  <div className="flex items-center gap-3 sm:justify-end">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[rgba(144,111,107,0.18)] bg-[#fbf4f1] px-3 py-2">
                      <button type="button" onClick={() => updateQuantity(product.slug, product.quantity - 1)} className="min-h-10 rounded-full bg-white px-4 text-base font-semibold text-primary">
                        -
                      </button>
                      <span className="min-w-8 text-center text-base font-semibold text-primary">{product.quantity}</span>
                      <button type="button" onClick={() => updateQuantity(product.slug, product.quantity + 1)} className="min-h-10 rounded-full bg-white px-4 text-base font-semibold text-primary">
                        +
                      </button>
                    </div>
                    <button type="button" onClick={() => removeProduct(product.slug)} className="text-sm font-semibold text-surface-muted">
                      Remove
                    </button>
                  </div>
                </div>
              ))}
              {unavailableSelections.length ? (
                <Notice>{unavailableSelections.length} unavailable item(s) will not be submitted.</Notice>
              ) : null}
            </div>

            <div className="rounded-[1.5rem] bg-[#fbf4f1] p-5">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Order summary</p>
              <SummaryLine label="Subtotal" value={formatMoney(subtotal)} />
              <SummaryLine label={deliveryRule?.title ?? "Delivery"} value={formatMoney(deliveryFee)} />
              <SummaryLine label="Total" value={formatMoney(total)} strong />
              <div className="mt-5 grid gap-3 rounded-[1.25rem] bg-white px-4 py-4">
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Edit details</p>
                <input value={customerName} onChange={(event) => setCustomerName(event.target.value)} placeholder="Your name *" className="min-h-12 rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-4 text-sm outline-none" />
                <input
                  value={customerPhone}
                  onChange={(event) => setCustomerPhone(normalizeSingaporePhone(event.target.value))}
                  placeholder="Handphone number *"
                  type="tel"
                  inputMode="numeric"
                  pattern="[0-9]{8}"
                  maxLength={8}
                  className="min-h-12 rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-4 text-sm outline-none"
                />
                <input value={customerEmail} onChange={(event) => setCustomerEmail(event.target.value)} placeholder="Email address (optional)" type="email" className="min-h-12 rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-4 text-sm outline-none" />
                <p className="text-sm text-surface-muted"><span className="font-semibold text-primary">Method:</span> {deliveryRule?.title ?? deliveryMethod}</p>
                {deliveryMethod === "delivery" ? (
                  <>
                    <textarea value={deliveryAddress} onChange={(event) => setDeliveryAddress(event.target.value)} rows={3} placeholder="Delivery address *" className="rounded-[1rem] border border-[rgba(144,111,107,0.18)] bg-white px-4 py-3 text-sm outline-none" />
                    <div className="grid gap-3 sm:grid-cols-2">
                      <input value={deliveryDate} onChange={(e) => setDeliveryDate(e.target.value)} type="date" min={minDeliveryDate} className="min-h-12 rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-4 text-sm outline-none" />
                      <select value={deliverySlot} onChange={(e) => setDeliverySlot(e.target.value)} className="min-h-12 rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-4 text-sm outline-none">
                        <option>9am - 11:59am</option>
                        <option>12pm - 2:59pm</option>
                        <option>3pm - 5:59pm</option>
                        <option>6pm - 8:59pm</option>
                        <option>9pm - 12am</option>
                      </select>
                    </div>
                  </>
                ) : (
                  <select
                    value={pickupPointId}
                    onChange={(event) => setPickupPointId(event.target.value)}
                    className="min-h-12 rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-4 text-sm outline-none"
                  >
                    {pickupOptions.map((option) => (
                      <option key={option.id} value={option.id}>
                        {option.label}
                      </option>
                    ))}
                  </select>
                )}
                <textarea value={notes} onChange={(event) => setNotes(event.target.value)} rows={3} placeholder="Special instructions or additional notes" className="rounded-[1rem] border border-[rgba(144,111,107,0.18)] bg-white px-4 py-3 text-sm outline-none" />
              </div>
            </div>
          </div>

          {!meetsMinimum && deliveryRule ? (
            <Notice>Add {formatMoney(amountToMinimum)} more to meet the minimum for {deliveryRule.title}.</Notice>
          ) : null}

          <StepActions>
            <button type="button" onClick={() => goToStep(2)} className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-6 text-base font-semibold text-primary">
              Back
            </button>
            <button type="submit" disabled={submitDisabled} className="min-h-14 rounded-full bg-primary px-6 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50">
              Send order request
            </button>
          </StepActions>
        </section>
      ) : null}

      <MobileStickyCartBar
        visible={step === 1}
        selectedItems={availableSelections}
        productCount={products.length}
        itemCount={itemCount}
        total={total}
        deliveryMethod={deliveryMethod}
        basketValid={basketValid}
        onContinue={() => goToStep(2)}
      />
    </form>
  );
}

function SummaryPill({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold text-primary">
      {label}: {value}
    </div>
  );
}

function SummaryLine({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div className={`mt-3 flex items-center justify-between gap-4 ${strong ? "border-t border-[rgba(144,111,107,0.16)] pt-3 text-lg font-black text-primary" : "text-sm text-surface-muted"}`}>
      <span>{label}</span>
      <span className={strong ? "" : "font-semibold text-primary"}>{value}</span>
    </div>
  );
}

function DesktopStickyOrderSummary({
  itemCount,
  subtotal,
  deliveryFee,
  total,
  deliveryMethod,
  deliveryTitle,
  pickupLabel,
  basketValid,
  onContinue,
}: {
  itemCount: number;
  subtotal: number;
  deliveryFee: number;
  total: number;
  deliveryMethod: DeliveryRule["method"] | "";
  deliveryTitle: string;
  pickupLabel: string;
  basketValid: boolean;
  onContinue: () => void;
}) {
  const deliverySelected = deliveryMethod === "delivery";
  const pickupSelected = deliveryMethod === "self-collection";
  const methodLabel = deliverySelected ? deliveryTitle : pickupSelected ? pickupLabel : "Not selected yet";

  return (
    <aside className="hidden rounded-[1.5rem] border border-[rgba(144,111,107,0.16)] bg-[#fffaf7] p-5 shadow-sm lg:sticky lg:top-6 lg:block">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-secondary">Basket total</p>
          <p className="mt-1 font-display text-3xl text-primary">{formatMoney(total)}</p>
        </div>
        <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-xs font-semibold text-primary">
          {itemCount} {itemCount === 1 ? "item" : "items"}
        </span>
      </div>

      <div className="mt-5 rounded-[1.25rem] bg-white px-4 py-4">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Selected delivery mode</p>
        <p className="mt-2 text-base font-black text-primary">{methodLabel}</p>
        <p className={`mt-1 text-sm ${deliveryMethod ? "text-surface-muted" : "font-semibold text-primary"}`}>
          {deliverySelected ? "Delivery fee is included below." : pickupSelected ? "Pickup has no delivery fee." : "Required: choose Delivery or Self-collection above before checkout."}
        </p>
      </div>

      <div className="mt-5">
        <SummaryLine label="Items added" value={formatMoney(subtotal)} />
        <SummaryLine label={deliverySelected ? deliveryTitle : "Delivery fee"} value={formatMoney(deliverySelected ? deliveryFee : 0)} />
        <SummaryLine label="Total now" value={formatMoney(total)} strong />
      </div>

      <button
        type="button"
        disabled={!basketValid}
        onClick={onContinue}
        className="mt-5 min-h-14 w-full rounded-full bg-primary px-5 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
      >
        Continue to details
      </button>
    </aside>
  );
}

function MobileStickyCartBar({
  visible,
  selectedItems,
  productCount,
  itemCount,
  total,
  deliveryMethod,
  basketValid,
  onContinue,
}: {
  visible: boolean;
  selectedItems: Array<Product & { quantity: number }>;
  productCount: number;
  itemCount: number;
  total: number;
  deliveryMethod: DeliveryRule["method"] | "";
  basketValid: boolean;
  onContinue: () => void;
}) {
  const [expanded, setExpanded] = useState(false);

  if (!visible) return null;

  const selectedProductCount = selectedItems.length;

  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-[rgba(144,111,107,0.16)] bg-white/95 px-4 py-3 shadow-[0_-12px_30px_rgba(55,30,20,0.12)] backdrop-blur lg:hidden">
      <div className="mx-auto max-w-5xl">
        {expanded ? (
          <div className="mb-3 max-h-[42vh] overflow-y-auto rounded-[1.25rem] border border-[rgba(144,111,107,0.14)] bg-[#fffaf7] p-4 shadow-sm">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">Selected items</p>
                <p className="mt-1 text-sm font-semibold text-primary">
                  {selectedProductCount} of {productCount} products selected • {itemCount} total {itemCount === 1 ? "item" : "items"}
                </p>
              </div>
              <button type="button" onClick={() => setExpanded(false)} aria-label="Minimise selected items" className="grid h-8 w-8 place-items-center rounded-full bg-[#f6ebe8] text-lg font-black leading-none text-primary">
                -
              </button>
            </div>

            {selectedItems.length ? (
              <div className="mt-3 grid gap-2">
                {selectedItems.map((item) => (
                  <div key={item.slug} className="flex items-center justify-between gap-3 rounded-[1rem] bg-white px-3 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-black text-primary">{item.name}</p>
                      <p className="text-xs text-surface-muted">{item.quantity} × {formatMoney(item.price)}</p>
                    </div>
                    <p className="shrink-0 text-sm font-black text-primary">{formatMoney(item.price * item.quantity)}</p>
                  </div>
                ))}
              </div>
            ) : (
              <p className="mt-3 rounded-[1rem] bg-white px-3 py-3 text-sm text-surface-muted">No jars selected yet. Tap Add on any product to start your basket.</p>
            )}
          </div>
        ) : null}

        <div className="flex items-center justify-between gap-3">
          <button type="button" onClick={() => setExpanded((current) => !current)} className="min-w-0 flex-1 text-left">
            <p className="text-xs font-semibold uppercase tracking-[0.22em] text-secondary">
              {selectedProductCount} of {productCount} selected • {deliveryMethod ? "mode selected" : "choose delivery/pickup"}
            </p>
            <p className="mt-1 text-2xl font-black text-primary">{formatMoney(total)}</p>
            <p className={`mt-0.5 text-xs font-semibold ${deliveryMethod ? "text-surface-muted" : "text-primary"}`}>
              {deliveryMethod ? `Tap to ${expanded ? "hide" : "view"} selected items` : "Required: select Delivery or Self-collection above"}
            </p>
          </button>
          <button
            type="button"
            disabled={!basketValid}
            onClick={onContinue}
            className="min-h-12 shrink-0 rounded-full bg-primary px-5 text-sm font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Checkout
          </button>
        </div>
      </div>
    </div>
  );
}

function Notice({ children }: { children: React.ReactNode }) {
  return (
    <div className="mt-5 rounded-[1.25rem] border border-[#e5c7be] bg-[#fbf0eb] px-4 py-3 text-sm text-primary">
      {children}
    </div>
  );
}

function StepActions({ children }: { children: React.ReactNode }) {
  return <div className="mt-6 flex flex-wrap justify-end gap-3">{children}</div>;
}
