import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { getAdjacentPosts, getBlogPost, getBlogPosts } from "@/lib/blogger";
import { getFeaturedBook } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { SITE_URL } from "@/lib/site";
import { JournalSidebar } from "@/components/journal/journal-sidebar";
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

export default async function PostPage({ params }: PageProps<"/[locale]/journal/[slug]">) {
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
    <div className="container-page py-10">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-8 text-xs text-muted">
        <Link href={`/${locale}/journal`} className="hover:text-ink">← {t.journal.back}</Link>
      </nav>

      <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_280px]">
        <article className="min-w-0">
          <header className="border-b border-line pb-6">
            {post.labels.length > 0 && (
              <p className="mb-3 flex flex-wrap gap-2 text-xs">
                {post.labels.map((l) => (
                  <span key={l} className="bg-forest/10 px-2 py-0.5 text-forest">{l}</span>
                ))}
              </p>
            )}
            <h1 className="font-serif text-4xl leading-tight md:text-5xl">{post.title}</h1>
            <p className="mt-4 text-sm text-muted">
              <time dateTime={post.published}>{formatDate(post.published, locale, { weekday: "long" })}</time>
              {" · "}
              {t.journal.minRead(post.readMinutes)}
              {" · "}
              {ml ? "പിള്ളതാങ്ങി പൊത്തകം" : "Pillathaangi Pothakam"}
            </p>
          </header>

          <div lang="ml" className="blog-body mt-8" dangerouslySetInnerHTML={{ __html: post.html }} />

          <footer className="mt-12 space-y-8 border-t border-line pt-6">
            <ShareButtons url={url} title={post.title} locale={locale} />

            {(adjacent.newer || adjacent.older) && (
              <nav aria-label={ml ? "മറ്റു ലേഖനങ്ങൾ" : "More posts"} className="grid gap-4 sm:grid-cols-2">
                {adjacent.older ? (
                  <Link href={`/${locale}/journal/${adjacent.older.slug}`} className="group border border-line p-4 hover:border-forest">
                    <span className="text-xs text-muted">← {ml ? "മുമ്പത്തെ ലേഖനം" : "Older post"}</span>
                    <span className="mt-1 block font-serif text-lg leading-snug group-hover:underline">{adjacent.older.title}</span>
                  </Link>
                ) : (
                  <span />
                )}
                {adjacent.newer && (
                  <Link href={`/${locale}/journal/${adjacent.newer.slug}`} className="group border border-line p-4 text-right hover:border-forest">
                    <span className="text-xs text-muted">{ml ? "അടുത്ത ലേഖനം" : "Newer post"} →</span>
                    <span className="mt-1 block font-serif text-lg leading-snug group-hover:underline">{adjacent.newer.title}</span>
                  </Link>
                )}
              </nav>
            )}

            <p className="text-xs text-muted">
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
