import Link from "next/link";
import { archiveMonths, type BlogPost } from "@/lib/blogger";
import { formatDate, formatPrice, lowestPrice, primaryTitle } from "@/lib/format";
import { BookCover } from "@/components/book/book-cover";
import type { Book, Locale } from "@/lib/types";

const monthName = (year: number, month: number, locale: Locale) =>
  new Intl.DateTimeFormat(locale === "ml" ? "ml-IN" : "en-IN", { month: "long", timeZone: "UTC" }).format(
    new Date(Date.UTC(year, month - 1, 1)),
  );

/** Blog sidebar: recent posts, archive by month, and a book from the shop. */
export function JournalSidebar({
  posts,
  currentSlug,
  locale,
  book,
}: {
  posts: Omit<BlogPost, "html">[];
  currentSlug?: string;
  locale: Locale;
  book: Book | null;
}) {
  const ml = locale === "ml";
  const recent = posts.filter((p) => p.slug !== currentSlug).slice(0, 5);
  const months = archiveMonths(posts);
  const years = [...new Set(months.map((m) => m.year))];

  return (
    <aside className="space-y-10 text-sm">
      <section>
        <h2 className="mb-3 border-b border-line pb-2 font-serif text-xl">{ml ? "പുതിയ ലേഖനങ്ങൾ" : "Recent posts"}</h2>
        <ul className="space-y-4">
          {recent.map((p) => (
            <li key={p.id}>
              <Link href={`/${locale}/journal/${p.slug}`} className="group grid grid-cols-[56px_1fr] gap-3">
                <span className="block aspect-square overflow-hidden bg-panel">
                  {p.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={p.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                  )}
                </span>
                <span>
                  <span className="line-clamp-2 leading-snug group-hover:underline">{p.title}</span>
                  <span className="text-xs text-muted">{formatDate(p.published, locale)}</span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {book && (
        <section>
          <h2 className="mb-3 border-b border-line pb-2 font-serif text-xl">{ml ? "ഈ മാസത്തെ പുസ്തകം" : "Book of the month"}</h2>
          <Link href={`/${locale}/books/${book.slug}`} className="group grid grid-cols-[72px_1fr] gap-3">
            <BookCover book={book} size="sm" sizes="72px" />
            <span>
              <span className="font-ml-serif leading-snug group-hover:underline">{primaryTitle(locale, book)}</span>
              {lowestPrice(book) !== null && <span className="mt-1 block">{formatPrice(lowestPrice(book)!)}</span>}
              <span className="mt-2 inline-block text-xs text-forest link-underline">{ml ? "പുസ്തകം കാണുക" : "View the book"}</span>
            </span>
          </Link>
        </section>
      )}

      <section>
        <h2 className="mb-3 border-b border-line pb-2 font-serif text-xl">{ml ? "ആർക്കൈവ്" : "Archive"}</h2>
        <div className="space-y-2">
          {years.map((y, i) => (
            <details key={y} open={i === 0}>
              <summary className="cursor-pointer py-1 font-medium">
                {y} <span className="text-muted">({months.filter((m) => m.year === y).reduce((s, m) => s + m.count, 0)})</span>
              </summary>
              <ul className="mt-1 space-y-1 pl-4">
                {months
                  .filter((m) => m.year === y)
                  .map((m) => (
                    <li key={m.key}>
                      <Link href={`/${locale}/journal?m=${m.key}`} className="text-muted hover:text-ink hover:underline">
                        {monthName(m.year, m.month, locale)} ({m.count})
                      </Link>
                    </li>
                  ))}
              </ul>
            </details>
          ))}
        </div>
      </section>
    </aside>
  );
}
