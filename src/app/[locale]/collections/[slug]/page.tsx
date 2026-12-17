import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { getBooks, getCollections } from "@/lib/data";
import { pick } from "@/lib/format";
import { kara } from "@/lib/kara";
import { BookCard } from "@/components/book/book-card";
import { IconBack } from "@/components/icons";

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

// The page shell renders at once; the part that reads the URL streams in behind a placeholder.
export default function CollectionPage({ params }: PageProps<"/[locale]/collections/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="page" />}>
      <CollectionContent params={params} />
    </Suspense>
  );
}

async function CollectionContent({ params }: { params: PageProps<"/[locale]/collections/[slug]">["params"] }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [collections, books] = await Promise.all([getCollections(), getBooks()]);
  const c = collections.find((x) => x.slug === slug);
  if (!c) notFound();
  const inCol = books.filter((b) => b.collection?.slug === c.slug);
  const k = kara(c.slug);

  return (
    <>
      <div className="on-cloth text-white" style={{ background: k.solid }}>
        <div className="container-page pt-8 pb-16 text-center lg:pb-20">
          <nav aria-label="Breadcrumb" className="flex justify-center">
            <Link href={`/${locale}/collections`} className="inline-flex min-h-11 items-center gap-2.5 decoration-gold-light underline-offset-[5px] hover:underline">
              <IconBack />
              <span className="pt-1">{t.collections.title}</span>
            </Link>
          </nav>
          <h1 className="page-title mt-6">{pick(locale, c.name_ml, c.name_en)}</h1>
          <span className="foil-rule mx-auto mt-6 bg-gold-light" aria-hidden />
          <p className="mx-auto mt-6 max-w-[42rem] text-xl leading-relaxed text-white/85">{pick(locale, c.description_ml, c.description_en)}</p>
        </div>
      </div>
      <span className="kasavu" aria-hidden />
      <div className="container-page pt-12">
        <p className="text-center text-gold-text">{t.collections.titles(inCol.length)}</p>
        <div className="mt-10 grid grid-cols-2 gap-x-6 gap-y-14 sm:grid-cols-3 lg:grid-cols-4 lg:gap-x-12">
          {inCol.map((b) => (
            <BookCard key={b.id} book={b} locale={locale} />
          ))}
        </div>
      </div>
    </>
  );
}
