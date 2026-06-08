import Link from "next/link";
import { unstable_noStore as noStore } from "next/cache";
import { featuredReview, listApprovedCustomerReviews } from "@/lib/chilli-data";

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return new Intl.DateTimeFormat("en-SG", { dateStyle: "medium" }).format(date);
}

export default async function ReviewsPage({
  searchParams,
}: {
  searchParams?: Promise<{ review_submitted?: string; review_error?: string }>;
}) {
  noStore();
  const params = (await searchParams) ?? {};
  const reviews = await listApprovedCustomerReviews(30);
  const featured = reviews.find((review) => review.id === featuredReview.id) ?? reviews[0] ?? featuredReview;
  const publicReviews = reviews.filter((review) => review.id !== featured.id);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <section className="rounded-[2rem] bg-[#fff8f4] p-6 shadow-sm sm:p-10">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Customer reviews</p>
        <h1 className="mt-3 max-w-3xl font-display text-5xl leading-none tracking-tight text-primary sm:text-7xl">
          What customers say about Choo Choo Chilli.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-8 text-surface-muted">
          Share your experience with our chilli jars, bento delivery, home-cooked dishes, or private dining. Reviews appear after approval.
        </p>
        <div className="mt-8 flex flex-wrap gap-3">
          <a href="#share-review" className="rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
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
        <article className="overflow-hidden rounded-[2rem] bg-white shadow-sm lg:col-span-2 lg:grid lg:grid-cols-[0.9fr_1.1fr]">
          <div className="bg-[#fff8f4] p-4 sm:p-6">
            <img
              src="/reviews/home-cooked-customer-review.jpg"
              alt="Home-cooked dishes customer review"
              loading="lazy"
              decoding="async"
              className="h-full max-h-[32rem] w-full rounded-[1.5rem] object-cover"
            />
          </div>
          <div className="p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Featured review</p>
            <p className="mt-4 text-5xl leading-none text-secondary">“</p>
            <p className="mt-2 text-base leading-8 text-surface-muted sm:text-lg">{featured.comment}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-xs font-semibold text-primary">★★★★★ {featured.rating}/5</span>
              <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-xs font-semibold text-primary">{featured.customerName}</span>
              {featured.createdAt ? (
                <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-xs font-semibold text-primary">{formatDate(featured.createdAt)}</span>
              ) : null}
            </div>
          </div>
        </article>
      </section>

      <section id="share-review" className="mt-12 grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
        <div className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Share a review</p>
          <h2 className="mt-2 font-display text-4xl text-primary">Tell us what you enjoyed.</h2>
          <p className="mt-3 text-sm leading-6 text-surface-muted">
            Your review will be sent to the Choo Choo Chilli team first, then published after approval.
          </p>
          {params.review_submitted ? (
            <p className="mt-5 rounded-[1.25rem] bg-[#eef5ed] px-4 py-3 text-sm font-semibold text-[#2f6b3d]">
              Thank you! Your review has been submitted for approval.
            </p>
          ) : null}
          {params.review_error ? (
            <p className="mt-5 rounded-[1.25rem] bg-[#f8e8e3] px-4 py-3 text-sm font-semibold text-primary">
              Sorry, we could not submit the review. Please add your name and a short comment.
            </p>
          ) : null}
          <form action="/api/reviews" method="post" className="mt-6 grid gap-4">
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-primary">Name *</span>
              <input name="customer_name" required maxLength={80} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-primary">Email (optional, not shown publicly)</span>
              <input name="customer_email" type="email" maxLength={120} className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-primary">Rating *</span>
              <select name="rating" defaultValue="5" className="rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none">
                <option value="5">★★★★★ 5 stars</option>
                <option value="4">★★★★☆ 4 stars</option>
                <option value="3">★★★☆☆ 3 stars</option>
                <option value="2">★★☆☆☆ 2 stars</option>
                <option value="1">★☆☆☆☆ 1 star</option>
              </select>
            </label>
            <label className="grid gap-2">
              <span className="text-sm font-semibold text-primary">Comment *</span>
              <textarea name="comment" required minLength={10} maxLength={1200} rows={6} className="rounded-[1.25rem] border border-[rgba(144,111,107,0.25)] bg-white px-4 py-3 text-sm outline-none" />
            </label>
            <button type="submit" className="justify-self-start rounded-full bg-primary px-7 py-4 text-base font-semibold text-white shadow-glow">
              Submit review
            </button>
          </form>
        </div>

        <div className="rounded-[2rem] bg-white p-6 shadow-sm sm:p-8">
          <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Approved comments</p>
          <h2 className="mt-2 font-display text-4xl text-primary">More customer notes.</h2>
          <div className="mt-6 grid gap-4">
            {publicReviews.length ? (
              publicReviews.map((review) => (
                <article key={review.id} className="rounded-[1.5rem] border border-[rgba(144,111,107,0.14)] bg-[#fff8f4] p-5">
                  <div className="flex flex-wrap items-center gap-2 text-xs font-semibold text-secondary">
                    <span>{"★".repeat(review.rating)}{"☆".repeat(5 - review.rating)}</span>
                    <span>·</span>
                    <span>{review.customerName}</span>
                    <span>·</span>
                    <span>{formatDate(review.createdAt)}</span>
                  </div>
                  <p className="mt-3 text-sm leading-7 text-surface-muted">{review.comment}</p>
                </article>
              ))
            ) : (
              <p className="rounded-[1.5rem] bg-[#fff8f4] p-5 text-sm leading-6 text-surface-muted">
                New approved customer reviews will appear here.
              </p>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
