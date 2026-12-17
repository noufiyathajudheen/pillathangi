import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { getBook, getBooks, getSettings } from "@/lib/data";
import { contributorName, pick, primaryTitle, secondaryTitle } from "@/lib/format";
import { storageUrl } from "@/lib/supabase/env";
import { SITE_URL } from "@/lib/site";
import { BookCover } from "@/components/book/book-cover";
import { BuyBox } from "@/components/book/buy-box";
import { BookTabs } from "@/components/book/book-tabs";
import { ReviewsSection } from "@/components/reviews/reviews-section";
import type { Book, Locale } from "@/lib/types";

export async function generateStaticParams() {
  const books = await getBooks();
  return LOCALES.flatMap((locale) => books.map((b) => ({ locale, slug: b.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/books/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const book = isLocale(locale) ? await getBook(slug) : null;
  if (!book || !isLocale(locale)) return {};
  const title = primaryTitle(locale, book);
  const description = (pick(locale, book.description_ml, book.description_en) ?? "").slice(0, 160);
  const cover = storageUrl(book.cover_path);
  return {
    title,
    description,
    alternates: {
      canonical: `/${locale}/books/${slug}`,
      languages: { ml: `/ml/books/${slug}`, en: `/en/books/${slug}` },
    },
    openGraph: { title, description, type: "book", images: cover ? [cover] : undefined },
  };
}

function jsonLd(book: Book, locale: Locale) {
  const authors = book.contributors.filter((c) => c.role === "author");
  const translators = book.contributors.filter((c) => c.role === "translator");
  return {
    "@context": "https://schema.org",
    "@type": "Book",
    name: book.title_ml,
    alternateName: book.title_en ?? undefined,
    inLanguage: "ml",
    url: `${SITE_URL}/${locale}/books/${book.slug}`,
    image: storageUrl(book.cover_path) ?? undefined,
    author: authors.map((a) => ({ "@type": "Person", name: a.name_en ?? a.name_ml })),
    translator: translators.map((a) => ({ "@type": "Person", name: a.name_en ?? a.name_ml })),
    numberOfPages: book.editions[0]?.pages ?? undefined,
    publisher: { "@type": "Organization", name: "Pillathaangi Pothakam" },
    offers: book.editions.map((e) => ({
      "@type": "Offer",
      price: e.price_inr,
      priceCurrency: "INR",
      availability: e.in_stock && book.status === "available" ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
    })),
  };
}

// The page shell renders at once; the part that reads the URL streams in behind a placeholder.
export default function BookPage({ params }: PageProps<"/[locale]/books/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="book" />}>
      <BookContent params={params} />
    </Suspense>
  );
}

async function BookContent({ params }: { params: PageProps<"/[locale]/books/[slug]">["params"] }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const book = await getBook(slug);
  if (!book) notFound();

  const t = getDictionary(locale);
  const settings = await getSettings();
  const second = secondaryTitle(locale, book);
  const subtitle = pick(locale, book.subtitle_ml, book.subtitle_en);
  const description = pick(locale, book.description_ml, book.description_en);
  const pages = book.editions.length === 1 ? book.editions[0].pages : null;
  const gallery = book.images.map((img) => ({ ...img, url: storageUrl(img.path) })).filter((i) => i.url);

  const specs = [
    { label: t.book.language, value: book.language === "Malayalam" && locale === "ml" ? "മലയാളം" : book.language },
    { label: t.book.pages, value: pages },
    { label: t.book.binding, value: book.binding },
    { label: t.book.published, value: book.published_year },
  ].filter((s) => s.value);

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd(book, locale)).replace(/</g, "\\u003c") }}
      />
      <div className="container-page pt-6 pb-24">
        <nav aria-label="Breadcrumb" className="mb-6 flex flex-wrap items-center text-sm">
          <Link href={`/${locale}/books`} className="inline-flex min-h-11 items-center pt-1 decoration-accent underline-offset-[5px] hover:underline">{t.book.breadcrumbBooks}</Link>
          {book.collection && (
            <>
              <span className="mx-2.5 pt-1 text-accent" aria-hidden>/</span>
              <Link href={`/${locale}/collections/${book.collection.slug}`} className="inline-flex min-h-11 items-center pt-1 decoration-accent underline-offset-[5px] hover:underline">
                {pick(locale, book.collection.name_ml, book.collection.name_en)}
              </Link>
            </>
          )}
          <span className="mx-2.5 pt-1 text-accent" aria-hidden>/</span>
          <span className="pt-1 text-muted">{primaryTitle(locale, book)}</span>
        </nav>

        <div className="grid gap-x-16 gap-y-10 lg:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] xl:gap-x-20">
          <div className="flex flex-col items-center border-y border-rule-2 bg-paper-2 px-10 py-10 sm:py-14 lg:sticky lg:top-28 lg:self-start lg:px-14 lg:py-16">
            <div className="w-full max-w-52 sm:max-w-64 lg:max-w-72">
              <BookCover book={book} priority sizes="320px" lift={false} />
            </div>
            {gallery.length > 0 && (
              <div className="mt-6 flex justify-center gap-3">
                {gallery.map((g) => (
                  <a key={g.id} href={g.url!} target="_blank" rel="noopener" className="relative block size-16 overflow-hidden border border-rule bg-paper">
                    <Image src={g.url!} alt={g.alt ?? ""} fill sizes="64px" className="object-cover" />
                  </a>
                ))}
              </div>
            )}
          </div>

          <div>
            <h1 lang={locale === "en" && book.title_en ? "en" : "ml"} className="text-[clamp(2.125rem,2.4vw+1.25rem,3.5rem)] leading-[1.15]">
              {primaryTitle(locale, book)}
            </h1>
            {second && <p className="mt-2 text-2xl text-muted italic">{second}</p>}
            {subtitle && <p className="mt-2 text-xl">{subtitle}</p>}
            <dl className="mt-6 space-y-1 text-lg">
              {book.contributors.map((c, i) => (
                <div key={i} className="flex gap-2">
                  <dt className="text-muted">{t.book.roles[c.role]}:</dt>
                  <dd>{contributorName(locale, c)}</dd>
                </div>
              ))}
            </dl>

            <div className="mt-9 border-t-2 border-ink pt-7">
              <BuyBox
                locale={locale}
                book={book}
                cover={storageUrl(book.cover_path)}
                whatsappNumber={settings.whatsapp_number}
              />
            </div>

            {specs.length > 0 && (
              <dl className="mt-10 grid grid-cols-2 border-t border-rule sm:grid-cols-4">
                {specs.map((s) => (
                  <div key={s.label} className="border-b border-rule py-3 pr-4">
                    <dt className="text-sm text-muted">{s.label}</dt>
                    <dd className="agate mt-1 text-lg">{s.value}</dd>
                  </div>
                ))}
              </dl>
            )}
            <p className="mt-5 text-sm text-muted">{t.book.postage(settings.free_postage_over)}</p>

            <div className="mt-14">
              <BookTabs
                tabs={[
                  {
                    id: "about",
                    label: t.book.about,
                    content: (
                      <div lang={description === book.description_ml ? "ml" : "en"} className="max-w-prose space-y-5 text-lg">
                        {(description ?? "").split(/\n{2,}/).map((p, i) => (
                          <p key={i}>{p}</p>
                        ))}
                      </div>
                    ),
                  },
                  {
                    id: "contents",
                    label: t.book.contents,
                    content:
                      book.contents.length > 0 ? (
                        <ol className="max-w-prose list-decimal space-y-2 pl-7 text-lg marker:text-muted marker:font-[family-name:var(--font-outlier)]">
                          {book.contents.map((c, i) => (
                            <li key={i}>{pick(locale, c.title_ml, c.title_en)}</li>
                          ))}
                        </ol>
                      ) : (
                        <p className="text-muted">{t.book.noContents}</p>
                      ),
                  },
                ]}
              />
            </div>
          </div>
        </div>
      </div>
      <ReviewsSection bookId={book.id} locale={locale} />
    </>
  );
}

