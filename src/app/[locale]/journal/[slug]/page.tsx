import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { getAdjacentPosts, getBlogPost, getBlogPosts } from "@/lib/blogger";
import { getFeaturedBook } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { JournalSidebar } from "@/components/journal/journal-sidebar";
import { IconArrow, IconBack } from "@/components/icons";
import { ShareButtons } from "@/components/journal/share-buttons";

export async function generateStaticParams() {
  const posts = (await getBlogPosts()) ?? [];
  // Prerender the latest posts; older ones render on first visit and are then cached.
  const recent = posts.slice(0, 30);
  return LOCALES.flatMap((locale) => recent.map((p) => ({ locale, slug: p.slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/journal/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = await getBlogPost(slug);
  if (!post || !isLocale(locale)) return {};
  return {
    title: post.title,
    description: post.excerpt,
    alternates: { canonical: `/${locale}/journal/${slug}` },
    openGraph: {
      title: post.title,
      description: post.excerpt,
      type: "article",
      publishedTime: post.published,
      images: post.image ? [post.image] : undefined,
    },
  };
}

// The page shell renders at once; the part that reads the URL streams in behind a placeholder.
export default function PostPage({ params }: PageProps<"/[locale]/journal/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="page" />}>
      <PostContent params={params} />
    </Suspense>
  );
}

async function PostContent({ params }: { params: PageProps<"/[locale]/journal/[slug]">["params"] }) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const post = await getBlogPost(slug);
  if (!post) notFound();
  const t = getDictionary(locale);
  const ml = locale === "ml";

  const [posts, adjacent, book] = await Promise.all([getBlogPosts(), getAdjacentPosts(slug), getFeaturedBook()]);
  const listPosts = (posts ?? []).map((p) => ({ ...p, html: undefined }));
  const url = `${SITE_URL}/${locale}/journal/${post.slug}`;

  const ld = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.published,
    dateModified: post.updated,
    image: post.image ?? undefined,
    url,
    publisher: { "@type": "Organization", name: "Pillathaangi Pothakam", url: SITE_URL },
  };

  return (
    <div className="container-page pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-8">
        <Link href={`/${locale}/journal`} className="inline-flex min-h-11 items-center gap-2.5 decoration-gold underline-offset-[5px] hover:underline"><IconBack /><span className="pt-1">{t.journal.back}</span></Link>
      </nav>

      <div className="grid gap-x-20 gap-y-20 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article className="min-w-0">
          <header className="max-w-[46rem]">
            {post.labels.length > 0 && (
              <p className="mb-3 flex flex-wrap gap-2 text-xs">
                {post.labels.map((l) => (
                  <span key={l} className="bg-panel px-2.5 pt-1 text-sm text-forest">{l}</span>
                ))}
              </p>
            )}
            <h1 className="font-display text-[clamp(2rem,4vw,3.25rem)] leading-[1.3] font-light">{post.title}</h1>
            <p className="mt-4 text-muted">
              <time dateTime={post.published}>{formatDate(post.published, locale, { weekday: "long" })}</time>
              {" · "}
              {t.journal.minRead(post.readMinutes)}
              {" · "}
              {ml ? "പിള്ളതാങ്ങി പൊത്തകം" : "Pillathaangi Pothakam"}
            </p>
          </header>

          <div lang="ml" className="blog-body mt-10 max-w-[46rem]" dangerouslySetInnerHTML={{ __html: post.html }} />

          <footer className="mt-16 max-w-[46rem] space-y-10">
            <ShareButtons url={url} title={post.title} locale={locale} />

            {(adjacent.newer || adjacent.older) && (
              <nav aria-label={ml ? "മറ്റു ലേഖനങ്ങൾ" : "More posts"} className="grid gap-4 sm:grid-cols-2">
                {adjacent.older ? (
                  <Link href={`/${locale}/journal/${adjacent.older.slug}`} className="group bg-panel p-6 pb-5 transition-shadow duration-300 hover:shadow-[inset_0_-4px_0_var(--color-gold)]">
                    <span className="flex items-center gap-2 text-sm"><IconBack />{ml ? "മുമ്പത്തെ ലേഖനം" : "Older post"}</span>
                    <span className="mt-2 block text-xl leading-snug">{adjacent.older.title}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {adjacent.newer && (
                  <Link href={`/${locale}/journal/${adjacent.newer.slug}`} className="group bg-panel p-6 pb-5 text-right transition-shadow duration-300 hover:shadow-[inset_0_-4px_0_var(--color-gold)]">
                    <span className="flex items-center justify-end gap-2 text-sm">{ml ? "അടുത്ത ലേഖനം" : "Newer post"}<IconArrow /></span>
                    <span className="mt-2 block text-xl leading-snug">{adjacent.newer.title}</span>
                  </Link>
                )}
              </nav>
            )}

            <p className="text-sm text-muted [overflow-wrap:anywhere]">
              {t.journal.original}:{" "}
              <a href={post.url} target="_blank" rel="noopener" className="link-underline">
                {post.url.replace(/^https?:\/\//, "")}
              </a>
            </p>
          </footer>
        </article>

        <JournalSidebar posts={listPosts} currentSlug={post.slug} locale={locale} book={book} />
      </div>
    </div>
  );
}
