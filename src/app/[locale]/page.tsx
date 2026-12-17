import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBooks, getCollections, getEventsSplit, getFeaturedBook, getSettings } from "@/lib/data";
import { getBlogPosts } from "@/lib/blogger";
import { contributorName, formatPrice, leadContributor, lowestPrice, pick, primaryTitle, secondaryTitle } from "@/lib/format";
import { storageUrl } from "@/lib/supabase/env";
import { kara } from "@/lib/kara";
import { displayPhone, waLink } from "@/lib/whatsapp";
import { AddFeatured } from "@/components/book/add-featured";
import { BookCard } from "@/components/book/book-card";
import { BookCover } from "@/components/book/book-cover";
import { EventCard } from "@/components/events/event-card";
import { PostCard } from "@/components/journal/post-card";
import { SectionHead } from "@/components/section-head";
import { IconWhatsApp } from "@/components/icons";

export default async function HomePage({ params }: PageProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);

  const [featured, books, collections, posts, events, settings] = await Promise.all([
    getFeaturedBook(),
    getBooks(),
    getCollections(),
    getBlogPosts(),
    getEventsSplit(),
    getSettings(),
  ]);
  const newest = [...books].sort((a, b) => b.created_at.localeCompare(a.created_at) || b.sort_order - a.sort_order).slice(0, 4);
  const [lead, ...otherPosts] = (posts ?? []).slice(0, 4);

  // "Siddha classics, / carefully printed": the head breaks at its comma.
  const [first, ...restOfTitle] = t.home.heroTitle.split(/(?<=,)\s+/);

  const price = featured ? lowestPrice(featured) : null;
  const author = featured ? leadContributor(featured) : null;
  const others = featured ? featured.contributors.filter((c) => c !== author) : [];
  const pages = featured?.editions.length === 1 ? featured.editions[0].pages : null;
  const canAdd = featured?.status === "available" && featured.editions.length === 1 && featured.editions[0].in_stock;

  return (
    <>
      {/* First screen: the head and its line at the left, the book of the month offered as a printed listing at the right. */}
      <section className="container-page">
        <div className="grid items-center gap-x-8 gap-y-10 py-10 lg:min-h-[min(42rem,calc(100svh-10rem))] lg:grid-cols-12 lg:py-14">
          <div className="lg:col-span-5">
            <h1 className="text-[clamp(2.5rem,4.4vw+0.5rem,4.5rem)] leading-[1.12]">
              <span className="block">{first}</span>{" "}
              {restOfTitle.length > 0 && <span className="block">{restOfTitle.join(" ")}</span>}
            </h1>
            <p className="lead mt-6 text-ink-2">{t.home.heroBody}</p>
            <div className="mt-9 flex flex-wrap items-center gap-x-8 gap-y-2">
              <Link href={`/${locale}/books`} className="btn btn-ink px-8">{t.home.browse}</Link>
              <a href="#how-ordering-works" className="inline-flex min-h-11 items-center pt-1 whitespace-nowrap link">{t.home.howOrdering}</a>
            </div>
          </div>

          {featured && (
            <div className="border-y border-rule-2 bg-paper-2 lg:col-span-7">
              <div className="grid gap-x-8 gap-y-6 px-5 py-8 sm:grid-cols-[minmax(0,12rem)_minmax(0,1fr)] sm:px-8 xl:grid-cols-[minmax(0,14rem)_minmax(0,1fr)] xl:gap-x-10 lg:px-9 lg:py-10">
                <figure>
                  <Link href={`/${locale}/books/${featured.slug}`} className="group mx-auto block max-w-52 sm:max-w-none" aria-label={primaryTitle(locale, featured)}>
                    <BookCover book={featured} priority sizes="(min-width: 1024px) 240px, 208px" />
                  </Link>
                  <figcaption className="mt-3 text-center text-sm text-muted sm:text-left">{t.home.bookOfMonth}</figcaption>
                </figure>

                <div className="flex min-w-0 flex-col">
                  <h2 className="text-[clamp(1.5rem,0.9vw+1rem,2rem)] leading-[1.25] [overflow-wrap:normal]">
                    <Link href={`/${locale}/books/${featured.slug}`} className="decoration-accent decoration-1 underline-offset-[0.18em] hover:underline">
                      {primaryTitle(locale, featured)}
                    </Link>
                  </h2>
                  {secondaryTitle(locale, featured) && <p className="mt-1 text-muted italic">{secondaryTitle(locale, featured)}</p>}
                  {author && <p className="mt-2 text-lg">{contributorName(locale, author)}</p>}
                  <dl className="mt-6 border-t border-rule">
                    {others.slice(0, 2).map((c, i) => (
                      <div key={i} className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 border-b border-rule py-2">
                        <dt className="text-sm text-muted">{t.book.roles[c.role]}</dt>
                        <dd>{contributorName(locale, c)}</dd>
                      </div>
                    ))}
                    {pages && (
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 border-b border-rule py-2">
                        <dt className="text-sm text-muted">{t.book.pages}</dt>
                        <dd className="agate">{pages}</dd>
                      </div>
                    )}
                    {featured.language && (
                      <div className="grid grid-cols-[8rem_minmax(0,1fr)] gap-x-4 border-b border-rule py-2">
                        <dt className="text-sm text-muted">{t.book.language}</dt>
                        <dd>{featured.language === "Malayalam" && locale === "ml" ? "മലയാളം" : featured.language}</dd>
                      </div>
                    )}
                  </dl>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-x-6 gap-y-4 pt-7">
                    {price !== null && <p className="agate text-[2.75rem] leading-none">{formatPrice(price)}</p>}
                    {canAdd ? (
                      <AddFeatured
                        book={{ slug: featured.slug, title_ml: featured.title_ml, title_en: featured.title_en, editions: featured.editions }}
                        cover={storageUrl(featured.cover_path)}
                        label={t.book.addToCart}
                      />
                    ) : (
                      <Link href={`/${locale}/books/${featured.slug}`} className="btn btn-primary max-sm:w-full">{t.journal.readMore}</Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      <section className="container-page pt-16 lg:pt-24">
        <SectionHead title={t.home.newTitles} href={`/${locale}/books`} more={t.home.seeAll} />
        <div className="mt-10 grid grid-cols-2 gap-x-[var(--gap-columns)] gap-y-12 md:grid-cols-4">
          {newest.map((b) => (
            <BookCard key={b.id} book={b} locale={locale} />
          ))}
        </div>
      </section>

      {/* The three collections as an index: binding colour, name and count, what it holds, a few of its volumes. */}
      <section className="container-page pt-[var(--section-gap-l)]">
        <SectionHead title={t.home.collections} href={`/${locale}/collections`} more={t.home.seeAll} />
        <ul>
          {collections.map((c) => {
            const inCol = books.filter((b) => b.collection?.slug === c.slug);
            return (
              <li key={c.id} className="border-b border-rule">
                <Link
                  href={`/${locale}/collections/${c.slug}`}
                  className="group grid items-center gap-x-8 gap-y-3 py-8 md:grid-cols-12"
                  style={{ "--bind": kara(c.slug).solid } as CSSProperties}
                >
                  <div className="md:col-span-4">
                    <div>
                      <h3 className="text-[clamp(1.5rem,1vw+1.125rem,2rem)] decoration-accent decoration-1 underline-offset-[0.18em] group-hover:underline">
                        {pick(locale, c.name_ml, c.name_en)}
                      </h3>
                      <p className="mt-1 text-sm text-muted">{t.collections.titles(inCol.length)}</p>
                    </div>
                  </div>
                  <p className="max-w-prose text-ink-2 md:col-span-5">{pick(locale, c.description_ml, c.description_en)}</p>
                  <div className="hidden justify-end gap-4 md:col-span-3 md:flex">
                    {inCol.slice(0, 2).map((b) => (
                      <div key={b.id} className="w-24">
                        <BookCover book={b} sizes="96px" lift={false} />
                      </div>
                    ))}
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      {lead && (
        <section className="container-page pt-[var(--section-gap)]">
          <SectionHead title={t.home.journal} href={`/${locale}/journal`} more={t.home.seeAll} />
          {lead.image ? (
            <div className="mt-10 grid gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <PostCard post={lead} locale={locale} large priority />
              </div>
              <div className="divide-y divide-rule lg:col-span-5 lg:border-l lg:border-rule lg:pl-[var(--gap-columns)] [&>*]:py-6 [&>*:first-child]:pt-0">
                {otherPosts.map((p) => (
                  <PostCard key={p.id} post={p} locale={locale} />
                ))}
              </div>
            </div>
          ) : (
            <div className="grid gap-x-[var(--gap-columns)] md:grid-cols-2 [&>*]:border-b [&>*]:border-rule [&>*]:py-8">
              {[lead, ...otherPosts].map((p) => (
                <PostCard key={p.id} post={p} locale={locale} />
              ))}
            </div>
          )}
        </section>
      )}

      {events.upcoming.length > 0 && (
        <section className="container-page pt-[var(--section-gap-s)]">
          <SectionHead title={t.home.events} href={`/${locale}/events`} more={t.home.seeAll} />
          <div>
            {events.upcoming.slice(0, 2).map((e) => (
              <EventCard key={e.id} event={e} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* The close: how an order travels, and where to send it. */}
      <section id="how-ordering-works" className="mt-[var(--section-gap)] scroll-mt-28 border-t-[6px] border-ink bg-paper-2 py-[var(--section-gap-s)]">
        <div className="container-page">
        <h2 className="section-title">{t.home.stepsTitle}</h2>
        <div className="grid gap-x-[var(--gap-columns)] gap-y-10 pt-10 lg:grid-cols-12">
          <ol className="grid gap-y-10 md:grid-cols-3 md:divide-x md:divide-rule lg:col-span-9">
            {t.home.steps.map((s, i) => (
              <li key={i} className="md:px-8 md:first:pl-0">
                <span className="block font-display text-[3.5rem] leading-none font-bold text-accent">{i + 1}</span>
                <h3 className="mt-5 text-[1.375rem]">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
          <div className="border-t-2 border-ink pt-5 lg:col-span-3">
            <a
              href={waLink(settings.whatsapp_number, "")}
              target="_blank"
              rel="noopener"
              className="btn btn-primary w-full"
            >
              <IconWhatsApp />
              <span className="agate pt-0.5 font-medium">{displayPhone(settings.whatsapp_number)}</span>
            </a>
            {settings.free_postage_over ? <p className="mt-4 text-sm text-muted">{t.book.postage(settings.free_postage_over)}</p> : null}
            <Link href={`/${locale}/how-to-order`} className="mt-3 inline-flex min-h-11 items-center pt-1 text-sm link">{t.home.howOrdering}</Link>
          </div>
        </div>
        </div>
      </section>
    </>
  );
}
