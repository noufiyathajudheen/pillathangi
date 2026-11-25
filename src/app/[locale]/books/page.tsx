import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks, getCollections } from "@/lib/data";
import { BookBrowser } from "@/components/book/book-browser";
import { BookCard } from "@/components/book/book-card";

export async function generateMetadata({ params }: PageProps<"/[locale]/books">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return { title: t.books.title, description: t.books.intro, alternates: { canonical: `/${locale}/books` } };
}

export default async function BooksPage({ params }: PageProps<"/[locale]/books">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [books, collections] = await Promise.all([getBooks(), getCollections()]);

  return (
    <div className="container-page py-12">
      <h1 className="font-serif text-5xl">{t.books.title}</h1>
      <p className="mt-3 mb-8 text-muted">{t.books.intro}</p>
      {/* The browser reads ?q= from the URL, so it renders after the static grid on first load. */}
      <Suspense
        fallback={
          <div className="mt-16 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
            {books.map((b) => (
              <BookCard key={b.id} book={b} locale={locale} />
            ))}
          </div>
        }
      >
        <BookBrowser books={books} collections={collections} locale={locale} />
      </Suspense>
    </div>
  );
}
