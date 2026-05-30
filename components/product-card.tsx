import Link from "next/link";
import { Product } from "@/lib/catalog";
import { spiceBadgeClass, spiceLabel } from "@/lib/spice";

export function ProductCard({ product }: { product: Product }) {
  const soldOut = !product.available;
  return (
    <article className="group overflow-hidden rounded-[1.75rem] bg-white shadow-sm transition hover:-translate-y-0.5 hover:shadow-glow">
      <div className={`relative overflow-hidden bg-gradient-to-br ${product.palette}`}>
        {product.image ? (
          <>
            <img
              src={product.image}
              alt={product.name}
              loading="lazy"
              decoding="async"
              className="h-72 w-full object-contain p-4 sm:h-80"
            />
          </>
        ) : (
          <div className="h-72 bg-gradient-to-br from-white/20 via-white/10 to-black/5 sm:h-80" />
        )}
        <div className="mx-4 mb-4 -mt-20 flex items-end justify-between gap-4 rounded-[1.5rem] border border-white/25 bg-white/88 px-4 py-4 text-primary shadow-sm backdrop-blur-md">
          <div className="min-w-0">
            <p className="text-[10px] uppercase tracking-[0.28em] text-secondary">{product.badge}</p>
            <h3 className="mt-1 line-clamp-2 text-2xl font-black tracking-tight">{product.name}</h3>
          </div>
          <div className={`shrink-0 rounded-full px-3 py-1 text-sm font-semibold ${soldOut ? "bg-primary text-white" : spiceBadgeClass(product.heat)}`}>
            {soldOut ? "Sold out" : spiceLabel(product.heat)}
          </div>
        </div>
      </div>
      <div className="space-y-4 p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="max-w-[70%]">
            <p className="text-[10px] uppercase tracking-[0.28em] text-secondary">{product.collection}</p>
            <p className="mt-2 text-sm leading-6 text-surface-muted">{product.description}</p>
            <p className="mt-3 text-xs font-semibold uppercase tracking-[0.24em] text-secondary">
              {soldOut ? "Currently unavailable" : "Available for order"}
            </p>
          </div>
          <p className="text-lg font-bold text-secondary">${product.price.toFixed(2)}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          {product.notes.map((note) => (
            <span key={note} className="rounded-full bg-[#f6ebe8] px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.18em] text-surface-muted">
              {note}
            </span>
          ))}
        </div>
        <div className="flex items-center justify-between">
          <Link
            href={`/products/${product.slug}`}
            className="inline-flex min-h-14 items-center rounded-full bg-primary px-6 text-base font-semibold text-white transition hover:bg-primary-deep"
          >
            View details
          </Link>
          {soldOut ? (
            <span className="inline-flex min-h-14 items-center rounded-full border border-[rgba(144,111,107,0.18)] px-5 text-base font-semibold text-surface-muted">
              Unavailable
            </span>
          ) : (
            <Link
              href={`/cart?add=${product.slug}`}
              className="inline-flex min-h-14 items-center rounded-full border border-[rgba(144,111,107,0.18)] px-5 text-base font-semibold text-primary transition hover:bg-[#f8ede8]"
            >
              Add to cart
            </Link>
          )}
        </div>
      </div>
    </article>
  );
}
