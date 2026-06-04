import Link from "next/link";

const reviewPlaceholders = [
  "Send us your customer review text and we will feature it here.",
  "Photo reviews can be added once we have the images ready.",
  "We can organise reviews by chilli jars, bento delivery, and catering.",
];

export default function ReviewsPage() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] bg-[#fff8f4] p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Customer reviews</p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl leading-none tracking-tight text-primary sm:text-7xl">
          What customers say about Choo Choo Chilli.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-surface-muted">
          A dedicated space for customer feedback, food photos, and kind words from chilli jar, bento delivery, and catering orders.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a
            href="https://wa.me/6596570688"
            target="_blank"
            rel="noreferrer"
            className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow"
          >
            Share a review
          </a>
          <Link
            href="/products"
            className="rounded-full border border-[rgba(144,111,107,0.18)] bg-white px-7 py-4 text-base font-semibold text-primary"
          >
            Browse chilli jars
          </Link>
        </div>
      </section>

      <section className="mt-12 grid gap-5 md:grid-cols-3">
        {reviewPlaceholders.map((text) => (
          <article key={text} className="rounded-[1.75rem] bg-white p-6 shadow-sm">
            <p className="text-4xl text-secondary">“</p>
            <p className="mt-3 text-sm leading-7 text-surface-muted">{text}</p>
          </article>
        ))}
      </section>
    </div>
  );
}
