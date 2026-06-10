import Link from "next/link";

export default function CateringThanksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Enquiry saved</p>
        <h1 className="mt-2 font-display text-5xl tracking-tight">Thanks. Private dining enquiry received.</h1>
        <p className="mt-4 text-lg leading-8 text-surface-muted">
          A confirmation record is queued now, so the follow-up path is already captured in the database and admin
          review can pick it up immediately.
        </p>
        <Link href="/catering" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
          Back to private dining
        </Link>
      </div>
    </div>
  );
}
