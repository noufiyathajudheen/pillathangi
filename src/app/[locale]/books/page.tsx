import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getBooks, getCollections } from "@/lib/data";
import { BookBrowser } from "@/components/book/book-browser";
import { BookCard } from "@/components/book/book-card";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/books">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMetadata({ locale, path: "/books", title: t.seo.books, description: `${t.books.intro} ${t.book.postage(null)}` });
}

export default async function BooksPage({ params }: PageProps<"/[locale]/books">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [books, collections] = await Promise.all([getBooks(), getCollections()]);

  return (
    <>
    <PageHead title={t.books.title} intro={t.books.intro} />
    <div className="container-page pt-10">
      {/* The browser reads ?q= from the URL, so it renders after the static grid on first load. */}
      <Suspense
        fallback={
          <div className="mt-16 grid grid-cols-2 gap-x-[var(--gap-columns)] gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
            {books.map((b) => (
              <BookCard key={b.id} book={b} locale={locale} />
            ))}
          </div>
        }
      >
        <BookBrowser books={books} collections={collections} locale={locale} />
      </Suspense>
    </div>
    </>
  );
}
