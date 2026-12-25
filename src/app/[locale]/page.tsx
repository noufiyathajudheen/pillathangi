import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import type { CSSProperties } from "react";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { ldHtml, pageMetadata, siteLd } from "@/lib/seo";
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
import { IconArrow, IconWhatsApp } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { seo } = getDictionary(locale);
  return pageMetadata({ locale, path: "", title: seo.home, absoluteTitle: true, description: seo.homeDescription });
}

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
      <script type="application/ld+json" dangerouslySetInnerHTML={ldHtml(...siteLd(locale, settings))} />
      {/* First screen: the head and its line at the left, the book of the month offered as a printed listing at the right. */}
      <section className="container-page">
        <div className="grid items-center gap-x-[clamp(2rem,4vw,4.5rem)] gap-y-12 py-12 lg:min-h-[min(40rem,calc(100svh-9rem))] lg:grid-cols-12 lg:py-16">
          <div className="min-w-0 lg:col-span-6">
            <h1 className="text-[clamp(2.75rem,4vw+0.75rem,4.75rem)] leading-[1.16]">
              <span className="block">{first}</span>{" "}
              {restOfTitle.length > 0 && <span className="block">{restOfTitle.join(" ")}</span>}
            </h1>
            <p className="lead mt-6 max-w-[36ch] text-ink-2">{t.home.heroBody}</p>
            <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3">
              <Link href={`/${locale}/books`} className="btn btn-primary px-9">{t.home.browse}</Link>
              <a href="#how-ordering-works" className="inline-flex min-h-11 items-center pt-1 whitespace-nowrap link">{t.home.howOrdering}</a>
            </div>
          </div>

          {featured && (
            <div className="min-w-0 bg-paper-2 lg:col-span-6">
              <div className="grid items-start gap-x-8 gap-y-7 p-6 sm:grid-cols-[minmax(0,13rem)_minmax(0,1fr)] sm:p-8 xl:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] xl:gap-x-10 xl:p-10">
                <figure>
                  <Link href={`/${locale}/books/${featured.slug}`} className="group mx-auto block max-w-56 sm:max-w-none" aria-label={primaryTitle(locale, featured)}>
                    <BookCover book={featured} priority sizes="(min-width: 1280px) 240px, 208px" />
                  </Link>
                  <figcaption className="mt-3 text-center text-sm text-muted sm:text-left">{t.home.bookOfMonth}</figcaption>
                </figure>

                <div className="flex h-full min-w-0 flex-col">
                  <h2 className="text-[clamp(1.5rem,0.8vw+1.05rem,2rem)] leading-[1.25] [overflow-wrap:normal]">
                    <Link href={`/${locale}/books/${featured.slug}`} className="decoration-accent decoration-1 underline-offset-[0.18em] hover:underline">
                      {primaryTitle(locale, featured)}
                    </Link>
                  </h2>
                  {secondaryTitle(locale, featured) && <p className="mt-1 text-muted italic">{secondaryTitle(locale, featured)}</p>}
                  {author && <p className="mt-3">{contributorName(locale, author)}</p>}
                  {(others.length > 0 || pages) && (
                    <p className="mt-1 text-sm text-muted">
                      {others[0] && <span className="block">{t.book.roles[others[0].role]}: {contributorName(locale, others[0])}</span>}
                      {pages && <span className="mt-0.5 block"><span className="agate">{pages}</span> {t.book.pages}</span>}
                    </p>
                  )}
                  <div className="mt-auto flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-rule pt-6 max-sm:mt-8">
                    {price !== null && <p className="agate text-[2.5rem] leading-none">{formatPrice(price)}</p>}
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

      {/* The three collections straight under the first screen, so a reader can go to their subject in one step. */}
      <section className="container-page pt-[var(--section-gap-s)]" aria-labelledby="home-collections">
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-rule pb-6">
          <h2 id="home-collections" className="section-title">{t.home.collections}</h2>
          <Link href={`/${locale}/collections`} className="group inline-flex min-h-11 items-center gap-2 text-accent">
            <span className="link-underline pt-1">{t.home.seeAll}</span>
            <IconArrow className="transition-transform duration-[220ms] ease-out group-hover:translate-x-1" />
          </Link>
        </div>
        <ul className="mt-10 grid gap-[var(--gap-columns)] md:grid-cols-3">
          {collections.map((c) => {
            const inCol = books.filter((b) => b.collection?.slug === c.slug);
            return (
              <li key={c.id} className="min-w-0">
                <Link
                  href={`/${locale}/collections/${c.slug}`}
                  className="group flex h-full flex-col border-t-[3px] border-[var(--bind)] bg-paper-2 p-6 transition-colors duration-200 hover:bg-paper-3 lg:p-8"
                  style={{ "--bind": kara(c.slug).solid } as CSSProperties}
                >
                  <h3 className="text-[clamp(1.5rem,0.8vw+1.125rem,1.875rem)] leading-[1.25] decoration-accent decoration-1 underline-offset-[0.18em] group-hover:underline">
                    {pick(locale, c.name_ml, c.name_en)}
                  </h3>
                  <p className="mt-1 text-sm text-muted">{t.collections.titles(inCol.length)}</p>
                  <p className="mt-4 text-ink-2">{pick(locale, c.description_ml, c.description_en)}</p>
                  {inCol.length > 0 && (
                    <div className="mt-auto grid grid-cols-3 gap-3 pt-8">
                      {inCol.slice(0, 3).map((b) => (
                        <BookCover key={b.id} book={b} sizes="120px" lift={false} />
                      ))}
                    </div>
                  )}
                </Link>
              </li>
            );
          })}
        </ul>
      </section>

      <section className="container-page pt-[var(--section-gap)]">
        <SectionHead title={t.home.newTitles} href={`/${locale}/books`} more={t.home.seeAll} />
        <div className="mt-10 grid grid-cols-2 gap-x-[var(--gap-columns)] gap-y-12 md:grid-cols-4">
          {newest.map((b) => (
            <BookCard key={b.id} book={b} locale={locale} />
          ))}
        </div>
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
        <section className="container-page pt-[var(--section-gap)]">
          <SectionHead title={t.home.events} href={`/${locale}/events`} more={t.home.seeAll} />
          <div>
            {events.upcoming.slice(0, 2).map((e) => (
              <EventCard key={e.id} event={e} locale={locale} />
            ))}
          </div>
        </section>
      )}

      {/* The close: how an order travels, and where to send it, on the press green's own pale tint. */}
      <section id="how-ordering-works" className="mt-[var(--section-gap)] mb-[calc(-1*var(--section-gap))] scroll-mt-28 bg-accent-tint py-[var(--section-gap-s)]">
        <div className="container-page grid gap-x-[var(--gap-columns)] gap-y-12 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <h2 className="section-title">{t.home.stepsTitle}</h2>
            <a
              href={waLink(settings.whatsapp_number, "")}
              target="_blank"
              rel="noopener"
              className="btn btn-primary mt-8 max-sm:w-full"
            >
              <IconWhatsApp />
              <span className="agate pt-0.5 font-medium">{displayPhone(settings.whatsapp_number)}</span>
            </a>
            {settings.free_postage_over ? <p className="mt-4 max-w-xs text-sm text-ink-2">{t.book.postage(settings.free_postage_over)}</p> : null}
            <Link href={`/${locale}/how-to-order`} className="mt-2 inline-flex min-h-11 items-center pt-1 text-sm link">{t.home.howOrdering}</Link>
          </div>
          <ol className="grid gap-y-10 md:grid-cols-3 md:gap-x-[var(--gap-columns)] lg:col-span-8">
            {t.home.steps.map((s, i) => (
              <li key={i} className="border-t border-accent/30 pt-6">
                <span className="agate block text-[2.5rem] leading-none text-accent">{String(i + 1).padStart(2, "0")}</span>
                <h3 className="mt-5 text-[1.375rem] leading-[1.3]">{s.title}</h3>
                <p className="mt-2 text-ink-2">{s.body}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>
    </>
  );
}
