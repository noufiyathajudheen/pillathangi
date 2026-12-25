import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import type { CSSProperties } from "react";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { breadcrumbLd, ldHtml, pageMetadata } from "@/lib/seo";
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
  return pageMetadata({
    locale,
    path: `/collections/${slug}`,
    title: getDictionary(locale).seo.collection(pick(locale, c.name_ml, c.name_en)),
    description: pick(locale, c.description_ml, c.description_en),
  });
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
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={ldHtml(
          breadcrumbLd(locale, [
            { name: t.collections.title, path: "/collections" },
            { name: pick(locale, c.name_ml, c.name_en), path: `/collections/${c.slug}` },
          ]),
        )}
      />
      <div className="container-page pt-6 lg:pt-8" style={{ "--bind": k.solid } as CSSProperties}>
        <nav aria-label="Breadcrumb">
          <Link href={`/${locale}/collections`} className="inline-flex min-h-11 items-center gap-2.5 text-sm decoration-accent underline-offset-[0.2em] hover:underline">
            <IconBack />
            <span className="pt-1">{t.collections.title}</span>
          </Link>
        </nav>
        <div className="grid gap-x-8 gap-y-4 pt-6 pb-10 lg:grid-cols-12 lg:items-end lg:pb-12">
          <div className="lg:col-span-7">
            <div>
              <h1 className="page-title">{pick(locale, c.name_ml, c.name_en)}</h1>
              <p className="mt-2 text-muted">{t.collections.titles(inCol.length)}</p>
            </div>
          </div>
          <p className="lead text-ink-2 lg:col-span-5 lg:pb-2">{pick(locale, c.description_ml, c.description_en)}</p>
        </div>
        <span className="block h-[3px] bg-[var(--bind)]" aria-hidden />
      </div>
      <div className="container-page pt-12">
        <div className="grid grid-cols-2 gap-x-[var(--gap-columns)] gap-y-12 sm:grid-cols-3 lg:grid-cols-4">
          {inCol.map((b) => (
            <BookCard key={b.id} book={b} locale={locale} />
          ))}
        </div>
      </div>
    </>
  );
}
