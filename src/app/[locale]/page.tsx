import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks, getCollections, getEventsSplit, getFeaturedBook } from "@/lib/data";
import { getBlogPosts } from "@/lib/blogger";
import { formatPrice, lowestPrice, pick, primaryTitle } from "@/lib/format";
import { BookCover } from "@/components/book/book-cover";
import { BookCard } from "@/components/book/book-card";
import { EventCard } from "@/components/events/event-card";
import { PostCard } from "@/components/journal/post-card";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [featured, books, collections, posts, events] = await Promise.all([
    getFeaturedBook(),
    getBooks(),
    getCollections(),
    getBlogPosts(),
    getEventsSplit(),
  ]);
  const newest = [...books].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.sort_order - a.sort_order).slice(0, 5);

  return (
    <>
      {/* Hero: one book, one clear next step */}
      <section className="container-page grid items-center gap-10 py-12 md:grid-cols-[1.1fr_1fr] md:py-20">
        <div>
          <h1 className="font-serif text-4xl leading-[1.1] text-ink sm:text-5xl md:text-6xl">{t.home.heroTitle}</h1>
          <p className="mt-6 max-w-lg text-muted">{t.home.heroBody}</p>
          <div className="mt-8 flex flex-wrap items-center gap-5">
            <Link href={`/${locale}/books`} className="btn btn-primary">{t.home.browse}</Link>
            <a href="#how-ordering-works" className="text-sm link-underline">{t.home.howOrdering}</a>
          </div>
        </div>
        {featured && (
          <div>
            <Link href={`/${locale}/books/${featured.slug}`} className="block bg-panel px-10 py-12 sm:px-20">
              <div className="mx-auto max-w-56">
                <BookCover book={featured} size="lg" priority sizes="224px" />
              </div>
            </Link>
            <div className="mt-3 flex items-start justify-between border-t border-line pt-3 text-sm">
              <div>
                <p className="text-xs text-muted">{t.home.bookOfMonth}</p>
                <Link href={`/${locale}/books/${featured.slug}`} className="font-ml-serif hover:underline">
                  {primaryTitle(locale, featured)}
                </Link>
              </div>
              {lowestPrice(featured) !== null && <p>{formatPrice(lowestPrice(featured)!)}</p>}
            </div>
          </div>
        )}
      </section>

      {/* How ordering works */}
      <section id="how-ordering-works" className="scroll-mt-28 bg-panel">
        <div className="container-page py-14">
          <h2 className="font-serif text-3xl">{t.home.stepsTitle}</h2>
          <ol className="mt-8 grid gap-8 md:grid-cols-3">
            {t.home.steps.map((s, i) => (
              <li key={i} className="flex gap-4 border-t border-line pt-5">
                <span className="font-serif text-3xl leading-none text-sage">{i + 1}</span>
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="mt-1 text-sm text-muted">{s.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* New titles */}
      <section className="container-page py-16">
        <SectionHead title={t.home.newTitles} href={`/${locale}/books`} more={t.home.seeAll} />
        <div className="mt-8 grid grid-cols-2 gap-x-5 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
          {newest.map((b) => (
            <BookCard key={b.id} book={b} locale={locale} />
          ))}
        </div>
      </section>

      {/* Collections */}
      <section className="container-page pb-16">
        <SectionHead title={t.home.collections} href={`/${locale}/collections`} more={t.home.seeAll} />
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {collections.map((c) => {
            const count = books.filter((b) => b.collection?.slug === c.slug).length;
            return (
              <Link key={c.id} href={`/${locale}/collections/${c.slug}`} className="group border border-line p-6 hover:border-forest">
                <h3 className="font-serif text-2xl group-hover:underline">{pick(locale, c.name_ml, c.name_en)}</h3>
                <p className="mt-1 text-xs text-muted">{t.collections.titles(count)}</p>
                <p className="mt-3 text-sm text-muted">{pick(locale, c.description_ml, c.description_en)}</p>
              </Link>
            );
          })}
        </div>
      </section>

      {events.upcoming.length > 0 && (
        <section className="container-page pb-16">
          <SectionHead title={t.home.events} href={`/${locale}/events`} more={t.home.seeAll} />
          <div className="mt-4">
            {events.upcoming.slice(0, 2).map((e) => (
              <EventCard key={e.id} event={e} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {posts && posts.length > 0 && (
        <section className="container-page pb-8">
          <SectionHead title={t.home.journal} href={`/${locale}/journal`} more={t.home.seeAll} />
          <div className="mt-8 grid gap-8 md:grid-cols-3">
            {posts.slice(0, 3).map((p) => (
              <PostCard key={p.id} post={p} locale={locale} large />
            ))}
          </div>
        </section>
      )}
    </>
  );
}

function SectionHead({ title, href, more }: { title: string; href: string; more: string }) {
  return (
    <div className="flex items-end justify-between border-b border-line pb-3">
      <h2 className="font-serif text-3xl">{title}</h2>
      <Link href={href} className="text-sm link-underline">{more}</Link>
    </div>
  );
}

