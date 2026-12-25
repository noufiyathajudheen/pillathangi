import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getBooks, getCollections } from "@/lib/data";
import { CollectionRow } from "@/components/collection-row";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/collections">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMetadata({ locale, path: "/collections", title: t.collections.title, description: `${t.collections.intro} ${t.books.intro}` });
}

export default async function CollectionsPage({ params }: PageProps<"/[locale]/collections">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [collections, books] = await Promise.all([getCollections(), getBooks()]);

  return (
    <>
    <PageHead title={t.collections.title} intro={t.collections.intro} />
    <div className="container-page">
      <ul>
        {collections.map((c) => (
          <li key={c.id}>
            <CollectionRow collection={c} books={books.filter((b) => b.collection?.slug === c.slug)} locale={locale} as="h2" />
          </li>
        ))}
      </ul>
    </div>
    </>
  );
}
