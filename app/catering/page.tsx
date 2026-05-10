import Link from "next/link";
import { menuHighlights, menuSections } from "@/lib/menu";
import { bentoSets } from "@/lib/catalog";
import { CateringEnquiryFlow } from "@/components/catering-enquiry-flow";
import { MenuBrowser } from "@/components/menu-browser";

export default function CateringPage() {
  const heroHighlights = menuHighlights.filter((h) => h.slug !== "festive-bento" && h.slug !== "home-made-chilli");

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="grid gap-8 lg:grid-cols-[1.05fr_0.95fr] lg:items-center">
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Catering enquiry</p>
          <h1 className="max-w-2xl font-display text-5xl leading-none tracking-tight text-primary sm:text-7xl">
            Catering for any occasion, from family dinners to corporate events.
          </h1>
          <p className="max-w-2xl text-lg leading-8 text-surface-muted">
            Browse the full menu below, then use the simple form to request a quote. Just your details, what you want,
            and any dietary restrictions.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="#enquiry" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Enquire now
            </Link>
            <Link href="/menu" className="rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-7 py-4 text-base font-semibold text-primary">
              Bento sets delivery
            </Link>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          {heroHighlights.slice(0, 4).map((item) => (
            <article key={item.slug} className="overflow-hidden rounded-[1.75rem] bg-white shadow-sm">
              <div className="bg-[#fff8f4] p-3">
                <img src={item.image} alt={item.title} loading="lazy" decoding="async" className="h-52 w-full object-contain" />
              </div>
              <div className="p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{item.category}</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-primary">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-surface-muted">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Bento sets reference */}
      <section className="mt-16">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Bento sets</p>
        <h2 className="mt-2 font-display text-3xl tracking-tight text-primary">Available bento sets</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-surface-muted">
          Order bento sets for lunch delivery, family events, or office meals. All sets include rice unless stated.
        </p>
        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {bentoSets.map((set) => (
            <div key={set.slug} className="rounded-[1.75rem] bg-white p-5 shadow-sm">
              <div className="flex items-center justify-between gap-2">
                <p className="text-xs font-semibold uppercase tracking-[0.28em] text-secondary">{set.title}</p>
                <span className="rounded-full bg-[#f6ebe8] px-3 py-1 text-sm font-black text-primary">${set.price.toFixed(2)}</span>
              </div>
              <ul className="mt-3 space-y-1">
                {set.items.map((item) => (
                  <li key={item} className="text-sm leading-6 text-surface-muted">• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      {/* Full catering menu reference */}
      <section className="mt-12">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Full catering menu</p>
        <h2 className="mt-2 font-display text-3xl tracking-tight text-primary">Menu reference</h2>
        <p className="mt-3 max-w-2xl text-sm leading-7 text-surface-muted">
          Browse the full catering menu below. Tell us which dishes you'd like in the enquiry form and we'll put together a quote.
        </p>
        <div className="mt-6 grid gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {menuSections.map((section) => (
            <div key={section.title} className="rounded-[1.75rem] bg-white p-5 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.28em] text-secondary">{section.title}</p>
              <p className="mt-1 text-sm text-surface-muted">{section.description}</p>
              <ul className="mt-3 space-y-1">
                {section.items.map((item) => (
                  <li key={item} className="text-sm leading-6 text-surface-muted">• {item}</li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>

      <div id="enquiry" className="mt-16 rounded-[2rem] bg-[#f5e3dc] p-6 sm:p-8">
        <h2 className="font-display text-3xl text-primary">Catering enquiry</h2>
        <p className="mt-3 max-w-3xl text-sm leading-7 text-surface-muted">
          Fill in your details, tell us what dishes interest you, and flag any dietary restrictions. We will get back to
          you promptly.
        </p>
        <CateringEnquiryFlow />
      </div>
    </div>
  );
}
