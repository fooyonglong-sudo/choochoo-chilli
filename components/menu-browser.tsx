"use client";

import { useMemo, useState } from "react";
import type { MenuHighlight, MenuSection } from "@/lib/menu";

type MenuBrowserProps = {
  highlights: MenuHighlight[];
  sections: MenuSection[];
  festiveBentoSets: Array<{
    slug: string;
    title: string;
    price: string;
    image: string;
    items: string[];
  }>;
  jarHighlights: Array<{
    slug: string;
    title: string;
    description: string;
    image: string;
  }>;
  showHighlights?: boolean;
  showSections?: boolean;
  showBentos?: boolean;
  showJars?: boolean;
};

const filters = ["All", "Banquet", "Mains", "Bento", "Jars"] as const;

export function MenuBrowser({
  highlights,
  sections,
  festiveBentoSets,
  jarHighlights,
  showHighlights = true,
  showSections = true,
  showBentos = true,
  showJars = true,
}: MenuBrowserProps) {
  const [query, setQuery] = useState("");
  const [activeFilter, setActiveFilter] = useState<(typeof filters)[number]>("All");

  const visibleHighlights = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return highlights.filter((item) => {
      const matchesQuery =
        !lowerQuery ||
        [item.title, item.description, item.category].some((value) => value.toLowerCase().includes(lowerQuery));
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Banquet" && item.category.toLowerCase().includes("special")) ||
        (activeFilter === "Mains" && item.category.toLowerCase().includes("main")) ||
        (activeFilter === "Bento" && item.category.toLowerCase().includes("bento")) ||
        (activeFilter === "Jars" && item.category.toLowerCase().includes("jar"));
      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, highlights, query]);

  const visibleSections = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return sections.filter((section) => {
      const sectionText = [section.title, section.description, ...section.items].join(" ").toLowerCase();
      const matchesQuery = !lowerQuery || sectionText.includes(lowerQuery);
      const matchesFilter =
        activeFilter === "All" ||
        (activeFilter === "Banquet" && section.title.toLowerCase().includes("special")) ||
        (activeFilter === "Mains" && section.title.toLowerCase().includes("selection")) ||
        (activeFilter === "Mains" && section.title.toLowerCase().includes("meat")) ||
        (activeFilter === "Mains" && section.title.toLowerCase().includes("pork")) ||
        (activeFilter === "Mains" && section.title.toLowerCase().includes("seafood")) ||
        (activeFilter === "Bento" && section.title.toLowerCase().includes("bento")) ||
        (activeFilter === "Jars" && section.title.toLowerCase().includes("jar"));
      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, query, sections]);

  const visibleBentos = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return festiveBentoSets.filter((set) => {
      const text = [set.title, set.price, ...set.items].join(" ").toLowerCase();
      const matchesQuery = !lowerQuery || text.includes(lowerQuery);
      const matchesFilter = activeFilter === "All" || activeFilter === "Bento";
      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, festiveBentoSets, query]);

  const visibleJars = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    return jarHighlights.filter((jar) => {
      const text = [jar.title, jar.description].join(" ").toLowerCase();
      const matchesQuery = !lowerQuery || text.includes(lowerQuery);
      const matchesFilter = activeFilter === "All" || activeFilter === "Jars";
      return matchesQuery && matchesFilter;
    });
  }, [activeFilter, jarHighlights, query]);

  return (
    <div className="grid gap-6">
      <div className="grid gap-4 rounded-[2rem] bg-white p-6 shadow-sm lg:grid-cols-[1fr_auto] lg:items-center">
        <label className="grid gap-2">
          <span className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Search menu</span>
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search dishes, sections, or jar names"
            className="w-full rounded-full border border-[rgba(144,111,107,0.25)] bg-white px-5 py-3 text-sm outline-none"
          />
        </label>
        <div className="flex flex-wrap gap-2">
          {filters.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => setActiveFilter(filter)}
              className={`rounded-full px-4 py-2 text-sm font-semibold transition ${
                activeFilter === filter ? "bg-primary text-white" : "bg-[#f6ebe8] text-primary"
              }`}
            >
              {filter}
            </button>
          ))}
        </div>
      </div>

      {showHighlights ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {visibleHighlights.map((item) => (
            <article key={item.slug} className="overflow-hidden rounded-[1.75rem] bg-white shadow-sm">
              <div className="bg-[#fff8f4] p-3">
                <img
                  src={item.image}
                  alt={item.title}
                  loading="lazy"
                  decoding="async"
                  className="h-52 w-full object-contain"
                />
              </div>
              <div className="p-5">
                <p className="text-[10px] font-semibold uppercase tracking-[0.28em] text-secondary">{item.category}</p>
                <h2 className="mt-2 text-2xl font-black tracking-tight text-primary">{item.title}</h2>
                <p className="mt-3 text-sm leading-6 text-surface-muted">{item.description}</p>
              </div>
            </article>
          ))}
        </div>
      ) : null}

      {showSections ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {visibleSections.map((section) => (
            <article key={section.title} className="rounded-[1.75rem] bg-white p-6 shadow-sm">
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">{section.title}</p>
              <h2 className="mt-2 font-display text-3xl text-primary">{section.description}</h2>
              <ul className="mt-5 space-y-3">
                {section.items.map((item) => (
                  <li key={item} className="rounded-[1rem] bg-[#f8ede8] px-4 py-3 text-sm leading-6 text-surface-ink">
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </div>
      ) : null}

      {showBentos ? (
        <section className="rounded-[2rem] bg-[#f5e3dc] p-6 sm:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Festive bentos</p>
              <h2 className="mt-2 font-display text-4xl tracking-tight">Set menus with clear price points</h2>
            </div>
            <p className="text-sm text-surface-muted">{visibleBentos.length} matching sets</p>
          </div>
          <div className="mt-6 grid gap-6 lg:grid-cols-3">
            {visibleBentos.map((set) => (
              <article key={set.slug} className="overflow-hidden rounded-[1.5rem] bg-white shadow-sm">
                <div className="bg-[#fff8f4] p-3">
                  <img
                    src={set.image}
                    alt={set.title}
                    loading="lazy"
                    decoding="async"
                    className="h-64 w-full object-contain"
                  />
                </div>
                <div className="p-5">
                  <div className="flex items-center justify-between gap-4">
                    <h3 className="font-display text-2xl text-primary">{set.title}</h3>
                    <span className="rounded-full bg-primary px-3 py-1 text-xs font-semibold uppercase tracking-[0.18em] text-white">
                      {set.price}
                    </span>
                  </div>
                  <ul className="mt-4 space-y-2 text-sm leading-6 text-surface-muted">
                    {set.items.map((item) => (
                      <li key={item}>• {item}</li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </section>
      ) : null}

      {showJars ? (
        <div className="grid gap-6 lg:grid-cols-2">
          {visibleJars.map((jar) => (
            <article key={jar.slug} className="overflow-hidden rounded-[1.75rem] bg-white shadow-sm">
              <div className="bg-[#fff8f4] p-3">
                <img src={jar.image} alt={jar.title} loading="lazy" decoding="async" className="h-60 w-full object-contain" />
              </div>
              <div className="p-6">
                <p className="text-xs font-semibold uppercase tracking-[0.35em] text-secondary">Jar line</p>
                <h3 className="mt-2 font-display text-3xl text-primary">{jar.title}</h3>
                <p className="mt-3 text-sm leading-7 text-surface-muted">{jar.description}</p>
              </div>
            </article>
          ))}
        </div>
      ) : null}
    </div>
  );
}
