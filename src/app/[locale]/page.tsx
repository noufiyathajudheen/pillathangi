import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks, getCollections, getEventsSplit, getFeaturedBook } from "@/lib/data";
import { getBlogPosts } from "@/lib/blogger";
import { contributorName, formatPrice, leadContributor, lowestPrice, pick, primaryTitle, secondaryTitle } from "@/lib/format";
import { keepNumber } from "@/lib/lettering";
import { storageUrl } from "@/lib/supabase/env";
import { kara } from "@/lib/kara";
import { AddFeatured } from "@/components/book/add-featured";
import { BookCard } from "@/components/book/book-card";
import { BookCover } from "@/components/book/book-cover";
import { EventCard } from "@/components/events/event-card";
import { PostCard } from "@/components/journal/post-card";
import { SectionHead } from "@/components/section-head";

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
  const newest = [...books].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.sort_order - a.sort_order).slice(0, 4);
  const [lead, ...otherPosts] = (posts ?? []).slice(0, 4);

  // "Siddha classics, / carefully printed": the copy breaks at its comma.
  // "Siddha classics, / carefully printed": the copy breaks at its comma.
  const [first, ...restOfTitle] = t.home.heroTitle.split(/(?<=,)\s+/);

  const price = featured ? lowestPrice(featured) : null;
  const author = featured ? leadContributor(featured) : null;
  const others = featured ? featured.contributors.filter((c) => c !== author) : [];
  const pages = featured?.editions.length === 1 ? featured.editions[0].pages : null;
  const canAdd = featured?.status === "available" && featured.editions.length === 1 && featured.editions[0].in_stock;

  return (
    <>
      {/* First viewport: the showroom. The edition stands in the middle, its particulars beside it. */}
      <section className="showroom on-cloth">
        <div className="container-page folio-hero">
          <h1 className="fh-title font-display text-[clamp(2.125rem,8.4vw,2.75rem)] leading-[1.36] font-light sm:text-[3.25rem] xl:text-[clamp(2.75rem,4.4vw,4.25rem)] xl:leading-[1.3]">
            <span className="block">{first}</span>{" "}
            {restOfTitle.length > 0 && <span className="block">{restOfTitle.join(" ")}</span>}
          </h1>

          {featured && (
            <div className="fh-feature">
              <figure className="fh-book">
                <Link href={`/${locale}/books/${featured.slug}`} className="group block" aria-label={primaryTitle(locale, featured)}>
                  <BookCover book={featured} priority sizes="(min-width: 1024px) 320px, 176px" />
                </Link>
                <figcaption className="mt-3 text-center text-sm text-gold-light xl:mt-6 xl:text-base">{t.home.bookOfMonth}</figcaption>
              </figure>

              <div className="fh-details xl:border-l xl:border-gold-light/45 xl:pl-11">
                <h2 className="font-display text-[1.0625rem] leading-[1.45] sm:text-[1.75rem] xl:text-[clamp(1.625rem,2.1vw,2rem)] xl:leading-[1.35]">
                  <Link href={`/${locale}/books/${featured.slug}`} className="decoration-gold-light decoration-1 underline-offset-8 hover:underline">
                    {keepNumber(primaryTitle(locale, featured))}
                  </Link>
                </h2>
                {secondaryTitle(locale, featured) && <p className="mt-1 text-mist max-sm:hidden">{secondaryTitle(locale, featured)}</p>}
                {author && <p className="mt-1 max-sm:text-sm sm:text-lg">{contributorName(locale, author)}</p>}
                <dl className="mt-6 grid max-w-xs grid-cols-[auto_1fr] gap-x-6 gap-y-1.5 max-sm:hidden">
                  {others.slice(0, 2).map((c, i) => (
                    <div key={i} className="contents">
                      <dt className="text-mist">{t.book.roles[c.role]}</dt>
                      <dd>{contributorName(locale, c)}</dd>
                    </div>
                  ))}
                  {pages && (
                    <>
                      <dt className="text-mist">{t.book.pages}</dt>
                      <dd className="tabular-nums">{pages}</dd>
                    </>
                  )}
                  {featured.language && (
                    <>
                      <dt className="text-mist">{t.book.language}</dt>
                      <dd>{featured.language === "Malayalam" && locale === "ml" ? "മലയാളം" : featured.language}</dd>
                    </>
                  )}
                </dl>
                {price !== null && <p className="mt-4 text-[1.75rem] leading-none tabular-nums sm:mt-7 sm:text-[2.25rem]">{formatPrice(price)}</p>}
                <div className="mt-4 sm:mt-6">
                  {canAdd ? (
                    <AddFeatured
                      book={{ slug: featured.slug, title_ml: featured.title_ml, title_en: featured.title_en, editions: featured.editions }}
                      cover={storageUrl(featured.cover_path)}
                      label={t.book.addToCart}
                    />
                  ) : (
                    <Link href={`/${locale}/books/${featured.slug}`} className="btn btn-gold max-sm:w-full max-sm:px-4">{t.journal.readMore}</Link>
                  )}
                </div>
              </div>
            </div>
          )}

          <div className="fh-copy">
            <span className="foil-rule mb-5 bg-gold-light xl:mb-7" aria-hidden />
            <p className="max-w-[30rem] leading-[1.8] text-mist sm:text-lg">{t.home.heroBody}</p>
            <div className="mt-6 flex flex-wrap items-center gap-x-8 gap-y-1 xl:mt-9">
              <Link href={`/${locale}/books`} className="btn btn-light px-8">{t.home.browse}</Link>
              <a href="#how-ordering-works" className="inline-flex min-h-11 items-center pt-1 text-gold-light link-underline decoration-gold-light">{t.home.howOrdering}</a>
            </div>
          </div>
        </div>
      </section>

      <section className="container-page pt-24 pb-28 lg:pt-28">
        <SectionHead title={t.home.newTitles} href={`/${locale}/books`} more={t.home.seeAll} />
        <div className="mt-12 grid grid-cols-2 gap-x-6 gap-y-14 md:grid-cols-4 lg:gap-x-12">
          {newest.map((b) => (
            <BookCard key={b.id} book={b} locale={locale} />
          ))}
        </div>
      </section>

      {/* The three collections, side by side, each lettered in its own cloth colour. */}
      <section className="bg-paper py-24">
        <div className="container-page">
          <SectionHead title={t.home.collections} href={`/${locale}/collections`} more={t.home.seeAll} />
          <ul className="mx-auto mt-14 grid max-w-xl gap-y-12 lg:max-w-none lg:grid-cols-3">
            {collections.map((c) => {
              const count = books.filter((b) => b.collection?.slug === c.slug).length;
              return (
                <li key={c.id} className="text-center lg:border-l lg:border-line lg:px-10 lg:first:border-l-0">
                  <Link href={`/${locale}/collections/${c.slug}`} className="group block">
                    <h3 className="font-display text-[1.75rem] leading-snug decoration-1 underline-offset-8 group-hover:underline" style={{ color: kara(c.slug).solid }}>
                      {pick(locale, c.name_ml, c.name_en)}
                    </h3>
                    <p className="mt-1 text-sm text-gold-text">{t.collections.titles(count)}</p>
                    <p className="mx-auto mt-4 max-w-sm text-muted">{pick(locale, c.description_ml, c.description_en)}</p>
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      </section>

      {/* How ordering works: back in the showroom. */}
      <section id="how-ordering-works" className="showroom on-cloth scroll-mt-28">
        <div className="container-page py-24">
          <div className="flex flex-col items-center text-center">
            <h2 className="section-title">{t.home.stepsTitle}</h2>
            <span className="foil-rule mt-5 bg-gold-light" aria-hidden />
          </div>
          <ol className="mx-auto mt-14 grid max-w-xl gap-12 lg:max-w-none lg:grid-cols-3 lg:gap-0">
            {t.home.steps.map((s, i) => (
              <li key={i} className="text-center lg:border-l lg:border-gold-light/30 lg:px-10 lg:first:border-l-0">
                <span className="font-display text-5xl leading-none font-light text-gold-light tabular-nums">{i + 1}</span>
                <p className="mt-5 font-display text-2xl leading-snug">{s.title}</p>
                <p className="mx-auto mt-2 max-w-xs text-mist">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {events.upcoming.length > 0 && (
        <section className="container-page pt-28">
          <SectionHead title={t.home.events} href={`/${locale}/events`} more={t.home.seeAll} />
          <div className="mt-10">
            {events.upcoming.slice(0, 2).map((e) => (
              <EventCard key={e.id} event={e} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {lead && (
        <section className="container-page pt-28">
          <SectionHead title={t.home.journal} href={`/${locale}/journal`} more={t.home.seeAll} />
          {lead.image ? (
            <div className="mt-12 grid gap-12 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-16">
              <PostCard post={lead} locale={locale} large />
              <div className="space-y-9">
                {otherPosts.map((p) => (
                  <PostCard key={p.id} post={p} locale={locale} />
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-12 grid gap-x-20 gap-y-11 lg:grid-cols-2">
              {[lead, ...otherPosts].map((p) => (
                <PostCard key={p.id} post={p} locale={locale} />
              ))}
            </div>
          )}
        </section>
      )}
    </>
  );
}
