import Link from "next/link";
import type { CSSProperties } from "react";
import { pick } from "@/lib/format";
import { kara } from "@/lib/kara";
import { getDictionary } from "@/i18n/dictionaries";
import { BookCover } from "@/components/book/book-cover";
import type { Book, Collection, Locale } from "@/lib/types";

/** A collection as a length of cloth: its name, what it holds, a few volumes, finished with its own border. */
export function CollectionRow({
  collection: c,
  books,
  locale,
  as: Heading = "h3",
}: {
  collection: Collection;
  books: Book[];
  locale: Locale;
  as?: "h2" | "h3";
}) {
  const t = getDictionary(locale);
  const k = kara(c.slug);
  return (
    <Link
      href={`/${locale}/collections/${c.slug}`}
      className="kara-row group block"
      style={{ "--thread": k.solid } as CSSProperties}
    >
      <div className="grid items-center gap-x-12 gap-y-4 py-9 md:grid-cols-[minmax(0,1fr)_minmax(0,1.3fr)] lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.2fr)_15rem] md:py-10">
        <div>
          <Heading className="section-title" style={{ color: k.solid }}>
            {pick(locale, c.name_ml, c.name_en)}
          </Heading>
          <p className="mt-1 text-sm text-muted">{t.collections.titles(books.length)}</p>
        </div>
        <p className="max-w-prose">{pick(locale, c.description_ml, c.description_en)}</p>
        <div className="hidden justify-end gap-3 lg:flex">
          {books.slice(0, 3).map((b) => (
            <div key={b.id} className="w-[4.5rem]">
              <BookCover book={b} sizes="72px" lift={false} />
            </div>
          ))}
        </div>
      </div>
      <span className="kara" aria-hidden />
    </Link>
  );
}
