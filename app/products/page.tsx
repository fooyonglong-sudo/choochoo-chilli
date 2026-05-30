import { ProductsBrowser } from "@/components/products-browser";
import { getProducts } from "@/lib/chilli-data";

export const dynamic = "force-dynamic";

export default async function ProductsPage() {
  const products = await getProducts();
  const availableCount = products.filter((product) => product.available).length;
  const soldOutCount = products.length - availableCount;

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Home Made Chilli</p>
        <h1 className="mt-2 font-display text-5xl tracking-tight text-primary">Choose a jar, then go straight to cart.</h1>
        <p className="mt-4 max-w-2xl text-lg leading-8 text-surface-muted">
          This page is only for the jar line from the menu PDF. Belacan, HaeBeeHiam, and Sambal come in small and large
          jars; Thai Spicy Chilli comes in a small jar only.
        </p>
        <div className="mt-5 flex flex-wrap gap-3 text-sm font-semibold text-secondary">
          <span className="rounded-full bg-[#f6ebe8] px-4 py-3">{availableCount} available</span>
          <span className="rounded-full bg-[#f6ebe8] px-4 py-3">{soldOutCount} sold out</span>
        </div>
      </div>
      <div className="mt-8">
        <ProductsBrowser products={products} />
      </div>
    </div>
  );
}
