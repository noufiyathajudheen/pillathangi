import Link from "next/link";
import { archiveMonths, type BlogPost } from "@/lib/blogger";
import { formatDate, formatPrice, lowestPrice, primaryTitle } from "@/lib/format";
import { IconChevron } from "@/components/icons";
import { PostImage } from "./post-image";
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
    <aside className="space-y-14">
      <section>
        <h2 className="mb-5 border-b-2 border-ink pb-2 text-[1.375rem]">{ml ? "പുതിയ ലേഖനങ്ങൾ" : "Recent posts"}</h2>
        <ul className="space-y-5">
          {recent.map((p) => (
            <li key={p.id}>
              <Link href={`/${locale}/journal/${p.slug}`} className="group flex items-start justify-between gap-4">
                <span>
                  <span className="line-clamp-2 leading-snug decoration-accent underline-offset-[0.18em] group-hover:underline">{p.title}</span>
                  <span className="mt-1 block text-sm text-muted">{formatDate(p.published, locale)}</span>
                </span>
                {p.image && <PostImage src={p.image} className="size-14 shrink-0" />}
              </Link>
            </li>
          ))}
        </ul>
      </section>

      {book && (
        <section>
          <h2 className="mb-5 border-b-2 border-ink pb-2 text-[1.375rem]">{ml ? "ഈ മാസത്തെ പുസ്തകം" : "Book of the month"}</h2>
          <Link href={`/${locale}/books/${book.slug}`} className="group grid grid-cols-[96px_1fr] gap-5">
            <BookCover book={book} sizes="96px" />
            <span>
              <span className="text-lg leading-snug decoration-accent underline-offset-[0.18em] group-hover:underline">{primaryTitle(locale, book)}</span>
              {lowestPrice(book) !== null && <span className="agate mt-1 block">{formatPrice(lowestPrice(book)!)}</span>}
              <span className="mt-3 inline-block link">{ml ? "പുസ്തകം കാണുക" : "View the book"}</span>
            </span>
          </Link>
        </section>
      )}

      <section>
        <h2 className="mb-5 border-b-2 border-ink pb-2 text-[1.375rem]">{ml ? "ആർക്കൈവ്" : "Archive"}</h2>
        <div className="space-y-2">
          {years.map((y, i) => (
            <details key={y} open={i === 0}>
              <summary className="flex min-h-11 items-center gap-2.5 text-lg">
                <IconChevron className="text-accent" />
                <span className="pt-1">{y} <span className="text-muted">({months.filter((m) => m.year === y).reduce((s, m) => s + m.count, 0)})</span></span>
              </summary>
              <ul className="mb-3 pl-[1.625rem]">
                {months
                  .filter((m) => m.year === y)
                  .map((m) => (
                    <li key={m.key}>
                      <Link href={`/${locale}/journal?m=${m.key}`} className="inline-flex min-h-9 items-center decoration-accent underline-offset-[0.18em] hover:underline">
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
