import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks, getCollections } from "@/lib/data";
import { pick } from "@/lib/format";
import { BookCover } from "@/components/book/book-cover";

export async function generateMetadata({ params }: PageProps<"/[locale]/collections">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return { title: t.collections.title, description: t.collections.intro };
}

export default async function CollectionsPage({ params }: PageProps<"/[locale]/collections">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [collections, books] = await Promise.all([getCollections(), getBooks()]);

  return (
    <div className="container-page py-12">
      <h1 className="font-serif text-5xl">{t.collections.title}</h1>
      <p className="mt-3 text-muted">{t.collections.intro}</p>
      <ul className="mt-10 divide-y divide-line border-y border-line">
        {collections.map((c) => {
          const inCol = books.filter((b) => b.collection?.slug === c.slug);
          return (
            <li key={c.id}>
              <Link href={`/${locale}/collections/${c.slug}`} className="group grid items-center gap-6 py-8 md:grid-cols-[1fr_1.4fr_auto]">
                <div>
                  <h2 className="font-serif text-3xl group-hover:underline">{pick(locale, c.name_ml, c.name_en)}</h2>
                  <p className="mt-1 text-xs text-muted">{t.collections.titles(inCol.length)}</p>
                </div>
                <p className="text-sm text-muted">{pick(locale, c.description_ml, c.description_en)}</p>
                <div className="flex gap-2">
                  {inCol.slice(0, 3).map((b) => (
                    <div key={b.id} className="w-14">
                      <BookCover book={b} size="sm" sizes="56px" />
                    </div>
                  ))}
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </div>
  );
}
