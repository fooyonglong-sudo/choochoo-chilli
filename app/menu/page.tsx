import { bentoMinimumSettingKey, festiveBentoSets, parseBentoMinimumOrder } from "@/lib/menu";
import { BentoEnquiryForm } from "@/components/bento-enquiry-form";
import { getSiteSettings } from "@/lib/chilli-data";

export default async function MenuPage() {
  const settings = await getSiteSettings();

  const bentoPrices = Object.fromEntries(
    festiveBentoSets.map((set) => [
      set.slug,
      settings[`bento_price_${set.slug}`] ?? set.price,
    ]),
  );
  const bentoMinimumOrders = Object.fromEntries(
    festiveBentoSets.map((set) => [
      set.slug,
      parseBentoMinimumOrder(settings[bentoMinimumSettingKey(set.slug)], set.minimumOrder),
    ]),
  );
  const minimumSummary = festiveBentoSets
    .map((set) => `${set.title}: ${bentoMinimumOrders[set.slug]}`)
    .join(" · ");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section>
        <div className="space-y-4">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Bento sets delivery</p>
          <h1 className="max-w-2xl font-display text-5xl leading-none tracking-tight text-primary sm:text-7xl">
            Bento sets delivered to your door.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-surface-muted">
            Choose from our bento sets. Each set has its own minimum order for delivery. Fill in your details and we will confirm your order via WhatsApp.
          </p>
        </div>

        <div className="mt-10 rounded-[2rem] bg-white p-5 shadow-sm sm:p-6">
          <div className="flex items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Set menus</p>
              <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Our bento sets</h2>
            </div>
            <span className="text-sm text-surface-muted">
              {festiveBentoSets.length} sets available · Minimums by set
            </span>
          </div>
          <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {festiveBentoSets.map((set) => (
              <article key={set.slug} className="overflow-hidden rounded-[1.75rem] border border-[rgba(144,111,107,0.12)]">
                <div className="bg-[#fff8f4] p-4">
                  {set.image ? (
                    <img src={set.image} alt={set.title} loading="lazy" decoding="async" className="h-72 w-full object-contain" />
                  ) : (
                    <div className="flex h-72 items-center justify-center rounded-[1.25rem] bg-gradient-to-br from-[#f6ebe8] to-[#ffd6c9]">
                      <p className="text-center font-display text-2xl text-primary">Your pick</p>
                    </div>
                  )}
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-3">
                    <h3 className="font-display text-3xl text-primary">{set.title}</h3>
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                      {bentoPrices[set.slug]}
                    </span>
                  </div>
                  <p className="mt-3 rounded-full bg-[#fcf4f1] px-4 py-2 text-sm font-semibold text-primary">
                    Minimum order: {bentoMinimumOrders[set.slug]} sets
                  </p>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-surface-muted">
                    {set.items.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <div id="enquiry" className="mt-16 rounded-[2rem] bg-[#f5e3dc] p-6 sm:p-8">
        <h2 className="font-display text-3xl text-primary">Order bento sets</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-surface-muted">
          Mix and match your sets, fill in your delivery details, and flag any dietary restrictions. Minimums: {minimumSummary}. We will confirm via WhatsApp.
        </p>
        <BentoEnquiryForm bentoPrices={bentoPrices} bentoMinimumOrders={bentoMinimumOrders} />
      </div>
    </div>
  );
}
