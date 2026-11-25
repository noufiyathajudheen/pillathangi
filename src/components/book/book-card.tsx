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
    <Link href={`/${locale}/books/${book.slug}`} className="group block">
      <div className="transition-transform duration-200 group-hover:-translate-y-1">
        <BookCover book={book} priority={priority} />
      </div>
      <div className="mt-3 space-y-0.5">
        <h3 lang={locale === "en" && book.title_en ? "en" : "ml"} className="font-ml-serif leading-snug text-ink group-hover:underline">
          {primaryTitle(locale, book)}
        </h3>
        {second && <p className="font-serif text-sm italic text-muted">{second}</p>}
        {author && <p className="text-xs text-muted">{contributorName(locale, author)}</p>}
        <p className="pt-1 text-sm font-medium">
          {book.status === "forthcoming" ? (
            <span className="text-sage">{t.books.forthcoming}</span>
          ) : price !== null ? (
            <>
              {book.editions.length > 1 && <span className="font-normal text-muted">{locale === "en" ? "from " : ""}</span>}
              {formatPrice(price)}
              {book.editions.length > 1 && locale === "ml" && <span className="font-normal text-muted"> {t.books.from}</span>}
            </>
          ) : null}
        </p>
      </div>
    </Link>
  );
}
