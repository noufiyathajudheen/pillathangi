import Link from "next/link";
import type { CSSProperties } from "react";
import { pick } from "@/lib/format";
import { kara } from "@/lib/kara";
import { getDictionary } from "@/i18n/dictionaries";
import { BookCover } from "@/components/book/book-cover";
import type { Book, Collection, Locale } from "@/lib/types";

/** A collection as one ruled row: its binding mark, name and count, what it holds, a few of its volumes. */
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
  return (
    <Link
      href={`/${locale}/collections/${c.slug}`}
      className="group grid items-center gap-x-[var(--gap-columns)] gap-y-4 border-b border-rule py-10 md:grid-cols-12 lg:py-12"
      style={{ "--bind": kara(c.slug).solid } as CSSProperties}
    >
      <div className="md:col-span-4">
        <div>
          <Heading className="text-[clamp(1.75rem,1.2vw+1.25rem,2.5rem)] leading-[1.2] decoration-accent decoration-1 underline-offset-[0.18em] group-hover:underline">
            {pick(locale, c.name_ml, c.name_en)}
          </Heading>
          <p className="mt-1 text-sm text-muted">{t.collections.titles(books.length)}</p>
        </div>
      </div>
      <p className="max-w-prose text-lg text-ink-2 md:col-span-5">{pick(locale, c.description_ml, c.description_en)}</p>
      <div className="hidden justify-end gap-4 md:col-span-3 md:flex">
        {books.slice(0, 2).map((b) => (
          <div key={b.id} className="w-24">
            <BookCover book={b} sizes="96px" lift={false} />
          </div>
        ))}
      </div>
    </Link>
  );
}
