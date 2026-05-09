import Link from "next/link";

export default function NewsletterThanksPage() {
  return (
    <div className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="rounded-[2rem] bg-white p-8 shadow-sm">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Subscription saved</p>
        <h1 className="mt-2 font-display text-5xl tracking-tight">Thanks. You’re on the list.</h1>
        <p className="mt-4 text-lg leading-8 text-surface-muted">
          A confirmation row is queued in the database now, so the subscription is traceable even before the email
          provider is connected.
        </p>
        <Link href="/" className="mt-6 inline-flex rounded-full bg-primary px-5 py-3 text-sm font-semibold text-white">
          Back to home
        </Link>
      </div>
    </div>
  );
}
