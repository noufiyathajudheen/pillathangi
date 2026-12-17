import Link from "next/link";
import { BookCover } from "./book-cover";
import { formatPrice, lowestPrice, primaryTitle, secondaryTitle } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import type { Book, Locale } from "@/lib/types";

/** One book on the shelf: its cover (which carries the author), the title in the head face, and the price in the listings face. */
export function BookCard({ book, locale, priority }: { book: Book; locale: Locale; priority?: boolean }) {
  const t = getDictionary(locale);
  const price = lowestPrice(book);
  const second = secondaryTitle(locale, book);

  return (
    <Link href={`/${locale}/books/${book.slug}`} className="group block">
      <BookCover book={book} priority={priority} />
      <div className="mt-5">
        <h3
          lang={locale === "en" && book.title_en ? "en" : "ml"}
          className="text-[1.125rem] leading-snug decoration-accent decoration-1 underline-offset-[0.2em] group-hover:underline sm:text-[1.25rem]"
        >
          {primaryTitle(locale, book)}
        </h3>
        {second && (
          <p lang={locale === "en" ? "ml" : "en"} className="mt-0.5 text-sm text-muted">
            {second}
          </p>
        )}
        <p className="mt-3 border-t border-rule pt-2.5">
          {book.status === "forthcoming" ? (
            <span className="text-sm text-accent">{t.books.forthcoming}</span>
          ) : price !== null ? (
            <span className="agate text-[1.0625rem]">
              {book.editions.length > 1 && locale === "en" && <span className="font-body text-sm text-muted">{t.books.from} </span>}
              {formatPrice(price)}
              {book.editions.length > 1 && locale === "ml" && <span className="font-body text-sm text-muted"> {t.books.from}</span>}
            </span>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
