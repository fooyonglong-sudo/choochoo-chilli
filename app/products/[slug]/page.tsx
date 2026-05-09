import Link from "next/link";
import { notFound } from "next/navigation";
import { getProductBySlug, getProducts } from "@/lib/chilli-data";

export async function generateStaticParams() {
  const products = await getProducts();
  return products.map((product) => ({ slug: product.slug }));
}

export default async function ProductDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const product = await getProductBySlug(slug);

  if (!product) {
    notFound();
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[1fr_0.85fr]">
        <div className={`rounded-[2rem] bg-gradient-to-br ${product.palette} p-5 shadow-glow sm:p-6`}>
          <div className="rounded-[1.75rem] bg-[#fff8f4] p-4">
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-[420px] w-full object-contain sm:h-[520px]"
              />
            ) : (
              <div className="flex h-[420px] items-center justify-center rounded-[1.5rem] sm:h-[520px]">
                <div className={`h-full w-full rounded-[1.5rem] bg-gradient-to-br ${product.palette}`} />
              </div>
            )}
          </div>
        </div>

        <div className="space-y-6">
          <div className="rounded-[1.75rem] bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">{product.badge}</p>
            <h1 className="mt-2 font-display text-5xl leading-tight text-primary">{product.name}</h1>
            <p className="mt-4 text-lg leading-8 text-surface-muted">{product.description}</p>
            <div className="mt-6 flex flex-wrap items-center gap-3">
              <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold uppercase tracking-[0.22em] text-primary">
                {product.available ? `${product.stockQuantity} in stock` : "Sold out"}
              </span>
              <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold uppercase tracking-[0.22em] text-primary">
                {product.heat}
              </span>
              <span className="rounded-full bg-[#f6ebe8] px-4 py-2 text-sm font-semibold uppercase tracking-[0.22em] text-primary">
                {product.collection}
              </span>
            </div>
            <div className="mt-6 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Price</p>
                <p className="mt-2 text-4xl font-black text-primary">${product.price.toFixed(2)}</p>
              </div>
              {product.available ? (
                <Link
                  href={`/cart?add=${product.slug}`}
                  className="inline-flex min-h-14 items-center rounded-full bg-primary px-6 text-base font-semibold text-white"
                >
                  Add to cart
                </Link>
              ) : (
                <span className="inline-flex min-h-14 items-center rounded-full bg-[#f6ebe8] px-6 text-base font-semibold text-surface-muted">
                  Currently unavailable
                </span>
              )}
            </div>
          </div>

          <div className="rounded-[1.75rem] bg-white p-6 shadow-sm">
            <h2 className="font-display text-3xl text-primary">Ingredients</h2>
            <ul className="mt-4 grid gap-2 text-sm leading-7 text-surface-ink">
              {product.ingredients.map((ingredient) => (
                <li key={ingredient} className="rounded-full bg-[#f8ede8] px-4 py-3">
                  {ingredient}
                </li>
              ))}
            </ul>
          </div>

          <div className="rounded-[1.75rem] bg-[#f5e3dc] p-6">
            <h2 className="font-display text-3xl text-primary">Why this page is simple</h2>
            <p className="mt-4 text-sm leading-7 text-surface-muted">
              The jar pages stay visual and direct. A customer should be able to see the food clearly, understand the
              heat and price quickly, and get to cart without getting lost.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
