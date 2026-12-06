"use client";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useDeferredValue, useMemo, useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { lowestPrice, normaliseSearch, pick } from "@/lib/format";
import { IconSearch } from "@/components/icons";
import { BookCard } from "./book-card";
import type { Book, Collection, Locale } from "@/lib/types";

type Sort = "recommended" | "priceAsc" | "priceDesc" | "newest";
const FORTHCOMING = "forthcoming";

function haystack(b: Book) {
  return normaliseSearch(
    [
      b.title_ml,
      b.title_en,
      b.subtitle_ml,
      b.subtitle_en,
      b.collection?.name_ml,
      b.collection?.name_en,
      ...b.contributors.flatMap((c) => [c.name_ml, c.name_en]),
    ]
      .filter(Boolean)
      .join(" "),
  );
}

/** All books on one shelf: search as you type, filter by collection, sort. */
export function BookBrowser({ books, collections, locale }: { books: Book[]; collections: Collection[]; locale: Locale }) {
  const t = getDictionary(locale);
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();

  const [query, setQuery] = useState(params.get("q") ?? "");
  const [filter, setFilter] = useState(params.get("c") ?? "all");
  const [sort, setSort] = useState<Sort>((params.get("sort") as Sort) || "recommended");
  const deferred = useDeferredValue(query);

  const indexed = useMemo(() => books.map((b) => ({ b, text: haystack(b) })), [books]);

  const results = useMemo(() => {
    const terms = normaliseSearch(deferred).split(" ").filter(Boolean);
    let list = indexed
      .filter(({ b }) =>
        filter === "all" ? true : filter === FORTHCOMING ? b.status === "forthcoming" : b.collection?.slug === filter,
      )
      .filter(({ text }) => terms.every((term) => text.includes(term)))
      .map(({ b }) => b);
    const price = (b: Book) => lowestPrice(b) ?? Number.POSITIVE_INFINITY;
    if (sort === "priceAsc") list = [...list].sort((a, b) => price(a) - price(b));
    if (sort === "priceDesc") list = [...list].sort((a, b) => (lowestPrice(b) ?? -1) - (lowestPrice(a) ?? -1));
    if (sort === "newest") list = [...list].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.sort_order - a.sort_order);
    return list;
  }, [indexed, deferred, filter, sort]);

  // Keep the URL shareable without adding history entries on every keystroke.
  const sync = (next: { q?: string; c?: string; sort?: string }) => {
    const sp = new URLSearchParams(params.toString());
    for (const [k, v] of Object.entries(next)) {
      if (!v || v === "all" || v === "recommended") sp.delete(k);
      else sp.set(k, v);
    }
    const qs = sp.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  };

  const tabs = [
    { id: "all", label: t.books.all },
    ...collections.map((c) => ({ id: c.slug, label: pick(locale, c.name_ml, c.name_en) })),
    { id: FORTHCOMING, label: t.books.forthcoming },
  ];

  return (
    <>
      <div className="flex flex-col gap-6">
        <div className="order-last flex gap-8 overflow-x-auto border-b border-line [scrollbar-width:none]" role="tablist" aria-label={t.nav.collections}>
          {tabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={filter === tab.id}
              onClick={() => {
                setFilter(tab.id);
                sync({ c: tab.id });
              }}
              className={`min-h-12 shrink-0 border-b-[3px] pt-1 text-lg whitespace-nowrap transition-colors ${filter === tab.id ? "border-gold text-forest" : "border-transparent text-muted hover:text-ink"}`}
            >
              {tab.label}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-stretch justify-between gap-4">
          <label className="field flex min-w-64 flex-1 items-center gap-3 py-0! focus-within:border-forest focus-within:outline-2 focus-within:outline-forest sm:max-w-xl">
            <IconSearch className="shrink-0 text-forest" />
            <span className="sr-only">{t.search.label}</span>
            <input
              type="search"
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                sync({ q: e.target.value });
              }}
              placeholder={t.search.placeholder}
              className="w-full bg-transparent pt-1 outline-none"
            />
          </label>
          <label className="flex">
            <span className="sr-only">{t.books.sort.label}</span>
            <select
              value={sort}
              onChange={(e) => {
                setSort(e.target.value as Sort);
                sync({ sort: e.target.value });
              }}
              className="field"
            >
              <option value="recommended">{t.books.sort.recommended}</option>
              <option value="priceAsc">{t.books.sort.priceAsc}</option>
              <option value="priceDesc">{t.books.sort.priceDesc}</option>
              <option value="newest">{t.books.sort.newest}</option>
            </select>
          </label>
        </div>
      </div>

      <p className="mt-7 text-muted" aria-live="polite">{t.books.count(results.length)}</p>
      {results.length === 0 ? (
        <p className="py-20 text-xl">{t.books.empty}</p>
      ) : (
        <div className="mt-6 grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-10">
          {results.map((b, i) => (
            <BookCard key={b.id} book={b} locale={locale} priority={i < 4} />
          ))}
        </div>
      )}
    </>
  );
}
