import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { getBooks, getCollections } from "@/lib/data";
import { pick } from "@/lib/format";
import { BookCard } from "@/components/book/book-card";

export async function generateStaticParams() {
  const collections = await getCollections();
  return LOCALES.flatMap((locale) => collections.map((c) => ({ locale, slug: c.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/collections/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  if (!isLocale(locale)) return {};
  const c = (await getCollections()).find((x) => x.slug === slug);
  if (!c) return {};
  return { title: pick(locale, c.name_ml, c.name_en), description: pick(locale, c.description_ml, c.description_en) };
}

export default async function CollectionPage({ params }: PageProps<"/[locale]/collections/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [collections, books] = await Promise.all([getCollections(), getBooks()]);
  const c = collections.find((x) => x.slug === slug);
  if (!c) notFound();
  const inCol = books.filter((b) => b.collection?.slug === c.slug);

  return (
    <div className="container-page py-12">
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
        <Link href={`/${locale}/collections`} className="hover:text-ink">{t.collections.title}</Link>
      </nav>
      <h1 className="font-serif text-5xl">{pick(locale, c.name_ml, c.name_en)}</h1>
      <p className="mt-3 max-w-2xl text-muted">{pick(locale, c.description_ml, c.description_en)}</p>
      <p className="mt-8 border-t border-line pt-4 text-xs text-muted">{t.collections.titles(inCol.length)}</p>
      <div className="mt-4 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
        {inCol.map((b) => (
          <BookCard key={b.id} book={b} locale={locale} />
        ))}
      </div>
    </div>
  );
}
