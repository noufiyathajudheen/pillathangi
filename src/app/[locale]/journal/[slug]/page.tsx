import type { Metadata } from "next";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { breadcrumbLd, ldHtml, organizationLd, pageMetadata } from "@/lib/seo";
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
  return pageMetadata({
    locale,
    path: `/journal/${slug}`,
    title: post.title,
    description: post.excerpt || `${post.title}. ${getDictionary(locale).journal.intro}`,
    image: post.image,
    type: "article",
    publishedTime: post.published,
    modifiedTime: post.updated,
    malayalamOnly: true,
  });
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
    "@type": "BlogPosting",
    headline: post.title,
    datePublished: post.published,
    dateModified: post.updated,
    description: post.excerpt || `${post.title}. ${getDictionary(locale).journal.intro}`,
    image: post.image ?? undefined,
    inLanguage: "ml",
    url: `${SITE_URL}/ml/journal/${post.slug}`,
    author: organizationLd,
    publisher: organizationLd,
  };

  return (
    <div className="container-page pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldHtml(ld, breadcrumbLd(locale, [{ name: t.journal.title, path: "/journal" }, { name: post.title, path: `/journal/${post.slug}` }]))} />
      <nav aria-label="Breadcrumb" className="mb-8">
        <Link href={`/${locale}/journal`} className="inline-flex min-h-11 items-center gap-2.5 decoration-accent underline-offset-[0.2em] hover:underline"><IconBack /><span className="pt-1">{t.journal.back}</span></Link>
      </nav>

      <div className="grid gap-x-20 gap-y-20 lg:grid-cols-[minmax(0,1fr)_18rem]">
        <article className="min-w-0">
          <header className="max-w-[46rem]">
            {post.labels.length > 0 && (
              <p className="mb-3 flex flex-wrap gap-2 text-xs">
                {post.labels.map((l) => (
                  <span key={l} className="border border-rule px-2.5 pt-1 text-sm text-accent">{l}</span>
                ))}
              </p>
            )}
            <h1 className="text-[clamp(2rem,2.4vw+1.25rem,3.5rem)] leading-[1.15]">{post.title}</h1>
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
                  <Link href={`/${locale}/journal/${adjacent.older.slug}`} className="group border border-rule p-6 pb-5 transition-colors hover:bg-paper-2">
                    <span className="flex items-center gap-2 text-sm"><IconBack />{ml ? "മുമ്പത്തെ ലേഖനം" : "Older post"}</span>
                    <span className="mt-2 block font-display text-xl leading-snug font-bold">{adjacent.older.title}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {adjacent.newer && (
                  <Link href={`/${locale}/journal/${adjacent.newer.slug}`} className="group border border-rule p-6 pb-5 text-right transition-colors hover:bg-paper-2">
                    <span className="flex items-center justify-end gap-2 text-sm">{ml ? "അടുത്ത ലേഖനം" : "Newer post"}<IconArrow /></span>
                    <span className="mt-2 block font-display text-xl leading-snug font-bold">{adjacent.newer.title}</span>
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
