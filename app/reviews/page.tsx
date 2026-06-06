import Link from "next/link";

const reviews = [
  {
    quote:
      "Choo Choo Chilli serves up hearty and comforting home-cooked style food that is packed with flavour, freshness and most importantly, heart. The Boneless Chicken Wing Prawn Paste was a standout dish; crispy on the outside, juicy on the inside, and packed with the fragrant umami goodness of prawn paste. The Ngoh Hiang was equally impressive, with its flavourful filling and perfectly crisp golden skin, delivering a satisfying bite every time. All the dishes were delicious and thoughtfully and skillfully prepared, bringing together the warmth and comfort of a truly memorable home-cooked meal.",
    image: "/reviews/home-cooked-customer-review.jpg",
    label: "Home-cooked dishes review",
    highlights: ["Boneless Chicken Wing Prawn Paste", "Ngoh Hiang", "Home-cooked comfort food"],
  },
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

      <section className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
        {reviews.map((review) => (
          <article key={review.label} className="overflow-hidden rounded-[2rem] bg-white shadow-sm lg:col-span-2 lg:grid lg:grid-cols-[0.9fr_1.1fr]">
            <div className="bg-[#fff8f4] p-4 sm:p-6">
              <img
                src={review.image}
                alt={review.label}
                loading="lazy"
                decoding="async"
                className="h-full max-h-[32rem] w-full rounded-[1.5rem] object-cover"
              />
            </div>
            <div className="p-6 sm:p-8">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Featured review</p>
              <p className="mt-4 text-5xl leading-none text-secondary">“</p>
              <p className="mt-2 text-base leading-8 text-surface-muted sm:text-lg">{review.quote}</p>
              <div className="mt-6 flex flex-wrap gap-2">
                {review.highlights.map((highlight) => (
                  <span key={highlight} className="rounded-full bg-[#f6ebe8] px-4 py-2 text-xs font-semibold text-primary">
                    {highlight}
                  </span>
                ))}
              </div>
            </div>
          </article>
        ))}
      </section>
    </div>
  );
}
