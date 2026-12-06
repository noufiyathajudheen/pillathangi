import Link from "next/link";
import { BookCover } from "./book-cover";
import { contributorName, formatPrice, leadContributor, lowestPrice, primaryTitle, secondaryTitle } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import type { Book, Locale } from "@/lib/types";

export function BookCard({ book, locale, priority }: { book: Book; locale: Locale; priority?: boolean }) {
  const t = getDictionary(locale);
  const author = leadContributor(book);
  const price = lowestPrice(book);
  const second = secondaryTitle(locale, book);

  return (
    <Link href={`/${locale}/books/${book.slug}`} className="group block text-center">
      <BookCover book={book} priority={priority} />
      <div className="mt-6">
        <h3
          lang={locale === "en" && book.title_en ? "en" : "ml"}
          className="font-display text-lg leading-snug decoration-gold decoration-1 underline-offset-[6px] group-hover:underline sm:text-xl"
        >
          {primaryTitle(locale, book)}
        </h3>
        {second && (
          <p lang={locale === "en" ? "ml" : "en"} className="mt-0.5 text-sm text-muted">
            {second}
          </p>
        )}
        {author && <p className="mt-0.5 text-sm text-muted">{contributorName(locale, author)}</p>}
        <p className="mt-2 text-lg text-gold-text tabular-nums">
          {book.status === "forthcoming" ? (
            <span className="text-base text-gold-text">{t.books.forthcoming}</span>
          ) : price !== null ? (
            <>
              {book.editions.length > 1 && locale === "en" && <span className="text-sm text-muted">{t.books.from} </span>}
              {formatPrice(price)}
              {book.editions.length > 1 && locale === "ml" && <span className="text-sm text-muted"> {t.books.from}</span>}
            </>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
