"use client";

import { useState } from "react";
import { menuSections } from "@/lib/menu";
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

export function CateringEnquiryFlow() {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventSlot, setEventSlot] = useState("9am – 11:59am");
  const [quantity, setQuantity] = useState(10);
  const [menuInterests, setMenuInterests] = useState<string[]>([]);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>([]);

  const syntheticEmail = `${customerPhone.replace(/\D+/g, "") || "lead"}@choochoochilli.local`;
  const submittedEmail = customerEmail.trim() || syntheticEmail;

  const compiledMessage = [
    `Phone: ${customerPhone || "Not specified"}`,
    `Menu interests: ${menuInterests.length ? menuInterests.join(", ") : "Not specified"}`,
    `Dietary restrictions: ${dietaryRestrictions.length ? dietaryRestrictions.join(", ") : "None"}`,
    `Delivery address: ${customerAddress || "Not specified"}`,
    `Event date: ${eventDate || "Not specified"} | Slot: ${eventSlot}`,
    `Quantity / pax: ${quantity}`,
  ].join("\n");

  const step1Valid = Boolean(
    customerName &&
      isValidSingaporePhone(customerPhone) &&
      customerAddress &&
      eventDate &&
      quantity >= 1,
  );

  function toggleInterest(title: string) {
    setMenuInterests((prev) =>
      prev.includes(title) ? prev.filter((i) => i !== title) : [...prev, title],
    );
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
      <input type="hidden" name="event_date" value={eventDate} />
      <input type="hidden" name="guest_count" value={String(quantity)} />
      <input type="hidden" name="service_type" value="Private dining" />
      <input type="hidden" name="message" value={compiledMessage} />

      <div className="mb-8 flex items-center gap-3">
        {([1, 2, 3] as const).map((s) => (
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
          {step === 1 ? "Your details" : step === 2 ? "Menu interests" : "Dietary restrictions"}
        </span>
      </div>

      {step === 1 && (
        <div className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 1 of 3</p>
          <h2 className="mt-2 font-display text-3xl text-primary">Your details</h2>
          <p className="mt-3 text-sm leading-7 text-surface-muted">
            Fill in your contact details, private dining date, and how many people we are feeding.
          </p>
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
                Delivery / event address *
              </p>
              <PostalAddressInput onAddressChange={setCustomerAddress} required />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                  Date of private dining *
                </p>
                <input
                  value={eventDate}
                  onChange={(event) => setEventDate(event.target.value)}
                  type="date"
                  className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
                />
              </div>
              <div>
                <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                  Time slot *
                </p>
                <select
                  value={eventSlot}
                  onChange={(e) => setEventSlot(e.target.value)}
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
            <div>
              <p className="mb-2 text-xs font-semibold uppercase tracking-[0.3em] text-secondary">
                Number of pax *
              </p>
              <input
                value={quantity}
                onChange={(event) => setQuantity(Number(event.target.value) || 0)}
                type="number"
                min={1}
                placeholder="10"
                className="w-full min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
              />
            </div>
          </div>
          <button
            type="button"
            disabled={!step1Valid}
            onClick={() => setStep(2)}
            className="mt-6 min-h-14 rounded-full bg-primary px-8 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
          >
            Next: Menu interests
          </button>
        </div>
      )}

      {step === 2 && (
        <div className="rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Step 2 of 3</p>
          <h2 className="mt-2 font-display text-3xl text-primary">What interests you from the menu?</h2>
          <p className="mt-3 text-sm leading-7 text-surface-muted">
            Tick all that apply. We will plan around your selections.
          </p>
          <div className="mt-6 grid gap-3 sm:grid-cols-2">
            {menuSections.map((section) => (
              <button
                key={section.title}
                type="button"
                onClick={() => toggleInterest(section.title)}
                className={[
                  "rounded-[1.5rem] border px-5 py-4 text-left transition",
                  menuInterests.includes(section.title)
                    ? "border-primary bg-[#fbf4f1]"
                    : "border-[rgba(144,111,107,0.14)] bg-white",
                ].join(" ")}
              >
                <div className="flex items-center justify-between gap-4">
                  <div>
                    <p className="text-sm font-semibold text-primary">{section.title}</p>
                    <p className="mt-1 text-xs text-surface-muted">{section.description}</p>
                  </div>
                  <div
                    className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                      menuInterests.includes(section.title)
                        ? "border-primary bg-primary"
                        : "border-[rgba(144,111,107,0.3)]"
                    }`}
                  >
                    {menuInterests.includes(section.title) && (
                      <svg className="h-3 w-3 text-white" fill="currentColor" viewBox="0 0 12 12">
                        <path d="M10.28 2.28L3.989 8.575 1.695 6.28A1 1 0 00.28 7.695l3 3a1 1 0 001.414 0l7-7A1 1 0 0010.28 2.28z" />
                      </svg>
                    )}
                  </div>
                </div>
              </button>
            ))}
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
              type="button"
              onClick={() => setStep(3)}
              className="min-h-14 rounded-full bg-primary px-8 text-base font-semibold text-white"
            >
              Next: Dietary restrictions
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div className="rounded-[2rem] bg-[#f5e3dc] p-5 shadow-sm sm:p-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">
            Step 3 of 3 — Optional
          </p>
          <h2 className="mt-2 font-display text-3xl text-primary">Any dietary restrictions?</h2>
          <p className="mt-3 text-sm leading-7 text-surface-muted">
            Skip and submit directly if there are none. Tick all that apply.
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
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Summary</p>
            <div className="mt-3 space-y-2 text-sm leading-6 text-surface-muted">
              <p>
                <span className="font-semibold text-primary">Name:</span> {customerName}
              </p>
              <p>
                <span className="font-semibold text-primary">Phone:</span> {customerPhone}
              </p>
              <p>
                <span className="font-semibold text-primary">Delivery address:</span> {customerAddress}
              </p>
              <p>
                <span className="font-semibold text-primary">Date:</span> {eventDate || "Not selected"}{eventDate ? ` | ${eventSlot}` : ""}
              </p>
              <p>
                <span className="font-semibold text-primary">Pax:</span> {quantity}
              </p>
              <p>
                <span className="font-semibold text-primary">Menu interests:</span>{" "}
                {menuInterests.length ? menuInterests.join(", ") : "Not specified"}
              </p>
            </div>
          </div>

          <div className="mt-6 flex gap-3">
            <button
              type="button"
              onClick={() => setStep(2)}
              className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-8 text-base font-semibold text-primary"
            >
              Back
            </button>
            <button
              type="submit"
              disabled={!step1Valid}
              className="min-h-14 rounded-full bg-primary px-8 text-base font-semibold text-white disabled:cursor-not-allowed disabled:opacity-50"
            >
              Send enquiry
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
