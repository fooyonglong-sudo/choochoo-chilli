import Link from "next/link";
import { Facebook, Instagram } from "lucide-react";

const traits = [
  { title: "0% Preservatives", body: "Small-batch food made for real meals, not shelf filler." },
  { title: "100% Homemade", body: "Cooked in-house with clear ingredients and familiar flavours." },
  { title: "100% Passion", body: "Warm, personal cooking that feels like home on every plate." },
];

const paths = [
  {
    title: "Home Made Chilli",
    description: "Choose your jars, check stock, and go straight to PayLah checkout.",
    href: "/products",
    cta: "Shop chilli jars",
  },
  {
    title: "Bento Sets Delivery",
    description: "Choose a set, quantity, delivery date, and dietary details in one simple enquiry.",
    href: "/menu",
    cta: "Browse bento sets",
  },
  {
    title: "Catering",
    description: "Pick dishes from the PDF menu, tell us the pax, and submit a clear enquiry.",
    href: "/catering",
    cta: "Enquire catering",
  },
];

export default async function HomePage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 lg:py-12">
      <section className="grid gap-10 lg:grid-cols-[1.1fr_0.9fr] lg:items-center">
        <div className="space-y-8">
          <div className="space-y-4">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Handcrafted in small batches</p>
            <h1 className="max-w-4xl font-display text-5xl leading-[0.95] tracking-tight text-primary sm:text-6xl lg:text-7xl">
              Homemade with passion
            </h1>
            <p className="max-w-2xl text-lg leading-8 text-surface-muted sm:text-xl">
              ChooChoo Chilli is a simple, warm storefront for chilli jars, bento set delivery, and catering. Built
              for older customers first, with big buttons, clear images, and fewer steps to order.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <Link href="/products" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Home Made Chilli
            </Link>
            <Link href="/menu" className="rounded-full bg-white px-7 py-4 text-base font-semibold text-primary shadow-sm ring-1 ring-[rgba(144,111,107,0.16)]">
              Bento Sets Delivery
            </Link>
            <Link href="/catering" className="rounded-full border border-[rgba(144,111,107,0.2)] bg-[#fff8f6] px-7 py-4 text-base font-semibold text-primary">
              Catering
            </Link>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            {traits.map((trait) => (
              <article key={trait.title} className="rounded-[1.5rem] bg-white p-5 shadow-sm ring-1 ring-[rgba(144,111,107,0.08)]">
                <p className="text-base font-black uppercase tracking-[0.16em] text-primary sm:text-lg">{trait.title}</p>
                <p className="mt-2 text-sm leading-6 text-surface-muted">{trait.body}</p>
              </article>
            ))}
          </div>
        </div>

        <div className="rounded-[2.5rem] bg-gradient-to-br from-[#f8dbc9] via-[#f7a77d] to-[#8b1b10] p-5 shadow-glow sm:p-6">
          <div className="rounded-[2rem] bg-[#2d1f1a] p-5 text-white sm:p-6">
            <div className="flex items-center justify-between gap-3 text-[11px] uppercase tracking-[0.32em] text-white/55">
              <span>Featured launch collection</span>
              <span>Live</span>
            </div>
            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <article className="rounded-[1.5rem] bg-white/10 p-4">
                <div className="overflow-hidden rounded-[1.25rem] bg-[#fff7f2]">
                  <img
                    src="/menu/chilli-jars.jpeg"
                    alt="ChooChoo Chilli jars"
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full object-contain p-3"
                  />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">Home Made Chilli</p>
                <h2 className="mt-2 text-2xl font-black">Jar line</h2>
                <p className="mt-2 text-sm leading-6 text-white/75">Sambal, belachan, and hae bee hiam from the PDF menu.</p>
              </article>
              <article className="rounded-[1.5rem] bg-white/10 p-4">
                <div className="overflow-hidden rounded-[1.25rem] bg-[#fff7f2]">
                  <img
                    src="/menu/bento-set-a.jpeg"
                    alt="Bento set from the PDF menu"
                    loading="lazy"
                    decoding="async"
                    className="h-56 w-full object-contain p-3"
                  />
                </div>
                <p className="mt-4 text-[11px] font-semibold uppercase tracking-[0.25em] text-white/55">Bento Sets Delivery</p>
                <h2 className="mt-2 text-2xl font-black">Set menus</h2>
                <p className="mt-2 text-sm leading-6 text-white/75">Clear price points and simple enquiry flow for families and events.</p>
              </article>
            </div>
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Simple ordering</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Three ways to buy</h2>
          </div>
          <p className="max-w-md text-sm leading-6 text-surface-muted">Keep the journey obvious: jars, bento delivery, and catering.</p>
        </div>
        <div className="mt-6 grid gap-5 lg:grid-cols-3">
          {paths.map((path) => (
            <article key={path.title} className="rounded-[1.75rem] bg-[#f8ede8] p-6">
              <p className="text-xs font-semibold uppercase tracking-[0.3em] text-secondary">Order path</p>
              <h3 className="mt-2 font-display text-3xl text-primary">{path.title}</h3>
              <p className="mt-3 text-sm leading-7 text-surface-muted">{path.description}</p>
              <Link
                href={path.href}
                className="mt-6 inline-flex min-h-14 items-center rounded-full bg-primary px-6 text-base font-semibold text-white"
              >
                {path.cta}
              </Link>
            </article>
          ))}
        </div>
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-6 lg:p-8">
        <div className="grid gap-8 lg:grid-cols-[1fr_1.1fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Made in the kitchen</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">Food that feels warm, simple, and personal.</h2>
            <p className="mt-4 max-w-xl text-surface-muted">
              The storefront should feel like a friendly home kitchen: clear photos, big words, and no clutter before
              a customer decides to order.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <article className="overflow-hidden rounded-[1.75rem] bg-[#fff8f4] p-3 shadow-sm">
              <img
                src="/menu/chilli-jars.jpeg"
                alt="ChooChoo Chilli jars"
                loading="lazy"
                decoding="async"
                className="h-56 w-full object-contain"
              />
            </article>
            <article className="overflow-hidden rounded-[1.75rem] bg-[#fff8f4] p-3 shadow-sm">
              <img
                src="/menu/bento-set-a.jpeg"
                alt="Bento set from the PDF menu"
                loading="lazy"
                decoding="async"
                className="h-56 w-full object-contain"
              />
            </article>
          </div>
        </div>
      </section>

      <section className="mt-14 rounded-[2rem] bg-white p-5 shadow-sm sm:p-8">
        <div className="grid gap-8 lg:grid-cols-[0.95fr_1.05fr] lg:items-center">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Stay updated</p>
            <h2 className="mt-2 font-display text-4xl tracking-tight text-primary">
              Sign up for new menus, promotions, and updates.
            </h2>
            <p className="mt-4 max-w-xl text-surface-muted">
              Keep it simple: one name, one email, and no clutter.
            </p>
            <div className="mt-6 flex gap-3">
              <a
                href="https://www.facebook.com/choochoochilli/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary"
                aria-label="Facebook"
              >
                <Facebook className="h-6 w-6" />
              </a>
              <a
                href="https://www.instagram.com/choochoochilli/"
                target="_blank"
                rel="noreferrer"
                className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-[rgba(144,111,107,0.18)] bg-white text-primary"
                aria-label="Instagram"
              >
                <Instagram className="h-6 w-6" />
              </a>
            </div>
          </div>
          <form action="/api/newsletter/subscribe" method="post" className="grid gap-4 rounded-[1.5rem] bg-[#f8ede8] p-5 sm:p-6">
            <div className="grid gap-4 sm:grid-cols-2">
              <input
                name="name"
                placeholder="Your name"
                className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
              />
              <input
                name="email"
                type="email"
                required
                placeholder="Email address"
                className="min-h-14 rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
              />
            </div>
            <p className="text-sm leading-6 text-surface-muted">
              New menus, updates, and promotions only.
            </p>
            <button type="submit" className="min-h-14 rounded-full bg-primary px-6 text-base font-semibold text-white">
              Sign me up
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
