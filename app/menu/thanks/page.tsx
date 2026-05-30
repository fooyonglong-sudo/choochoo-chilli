import Link from "next/link";

export default function BentoThanksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Enquiry saved</p>
        <h1 className="mt-2 font-display text-5xl tracking-tight text-primary">Thanks. Bento order received.</h1>
        <p className="mt-4 text-lg leading-8 text-surface-muted">
          Your enquiry is in the system. We will confirm your order and delivery details via WhatsApp shortly.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/menu" className="inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
            Back to bento sets
          </Link>
          <a
            href="https://wa.me/6596570688"
            target="_blank"
            rel="noreferrer"
            className="inline-flex rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-3 text-sm font-semibold text-primary"
          >
            WhatsApp us directly
          </a>
        </div>
      </div>
    </div>
  );
}
