"use client";

import { useMemo, useState } from "react";
import { ProductCard } from "@/components/product-card";
import type { Product } from "@/lib/catalog";

type ProductsBrowserProps = {
  products: Product[];
};

export function ProductsBrowser({ products }: ProductsBrowserProps) {
  const [query, setQuery] = useState("");
  const [collection, setCollection] = useState("All");

  const collections = useMemo(
    () => ["All", ...Array.from(new Set(products.map((product) => product.collection)))],
    [products],
  );

  const filteredProducts = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return products.filter((product) => {
      const text = [product.name, product.description, product.badge, product.collection, ...product.notes]
        .join(" ")
        .toLowerCase();
      const matchesQuery = !lowerQuery || text.includes(lowerQuery);
      const matchesCollection = collection === "All" || product.collection === collection;
      return matchesQuery && matchesCollection;
    });
  }, [collection, products, query]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 rounded-[2rem] bg-white p-5 shadow-sm lg:grid-cols-[1fr_auto] lg:items-center">
        <label className="grid gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Search products</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by name, badge, ingredients, or collection"
            className="min-h-14 w-full rounded-full border border-[rgba(144,111,107,0.22)] bg-white px-5 py-4 text-base outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-3">
          {collections.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setCollection(item)}
              className={`rounded-full px-5 py-3 text-base font-semibold transition ${
                collection === item ? "bg-primary text-white" : "bg-[#f6ebe8] text-primary"
              }`}
            >
              {item}
            </button>
          ))}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        {filteredProducts.map((product) => (
          <ProductCard key={product.slug} product={product} />
        ))}
      </div>

      {!filteredProducts.length ? (
        <div className="rounded-[1.75rem] bg-white p-6 text-sm text-surface-muted shadow-sm">
          No products match the current filters.
        </div>
      ) : null}
    </div>
  );
}
