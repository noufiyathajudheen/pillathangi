import type { Metadata } from "next";
import { contributorName, leadContributor, lowestPrice, formatPrice, pick } from "./format";
import { SITE_URL } from "./site";
import { storageUrl } from "./supabase/env";
import type { Book, Locale, RatingSummary, Review, Settings } from "./types";

const ORG_NAME = "Pillathaangi Pothakam";
const ORG_ID = `${SITE_URL}/#organization`;

export const siteName = (locale: Locale) => (locale === "ml" ? "പിള്ളതാങ്ങി പൊത്തകം" : ORG_NAME);

/** One line of plain text, cut at a word so Malayalam letters are never split. */
export function snippet(text: string | null | undefined, max = 160) {
  const s = (text ?? "").replace(/\s+/g, " ").trim();
  if (s.length <= max) return s;
  const cut = s.slice(0, max - 1);
  const space = cut.lastIndexOf(" ");
  return `${cut.slice(0, space > 0 ? space : undefined).replace(/[\s,.;:]+$/, "")}…`;
}

type PageMeta = {
  locale: Locale;
  /** Path after the language, e.g. "/books/malavakadam"; "" for the home page. */
  path: string;
  title: string;
  description?: string | null;
  /** Full title, without the site name added after it. */
  absoluteTitle?: boolean;
  /** Page image; without one, the shared logo card is used. */
  image?: string | null;
  type?: "website" | "article" | "book";
  publishedTime?: string;
  modifiedTime?: string;
  /** Set when the content exists in Malayalam only, so /en is a copy of /ml. */
  malayalamOnly?: boolean;
};

/**
 * Every public page builds its metadata here. Next.js merges metadata shallowly: a page that sets
 * only part of `openGraph` or `alternates` loses the rest, so each page needs the full set.
 */
export function pageMetadata(p: PageMeta): Metadata {
  const description = snippet(p.description) || undefined;
  const url = `/${p.locale}${p.path}`;
  const shared = {
    title: p.title,
    description,
    url: p.malayalamOnly ? `/ml${p.path}` : url,
    siteName: siteName(p.locale),
    locale: p.locale === "ml" ? "ml_IN" : "en_IN",
    images: p.image
      ? [{ url: p.image, alt: p.title }]
      : [{ url: `/brand/og-${p.locale}.png`, width: 1200, height: 630, alt: siteName(p.locale) }],
  };
  return {
    title: p.absoluteTitle ? { absolute: p.title } : p.title,
    description,
    alternates: p.malayalamOnly
      ? { canonical: `/ml${p.path}` }
      : { canonical: url, languages: { ml: `/ml${p.path}`, en: `/en${p.path}`, "x-default": `/ml${p.path}` } },
    openGraph:
      p.type === "article"
        ? { ...shared, type: "article", publishedTime: p.publishedTime, modifiedTime: p.modifiedTime }
        : { ...shared, type: p.type ?? "website" },
    // Covers and posters are upright, which the large card would crop.
    twitter: { card: p.image && p.type !== "article" ? "summary" : "summary_large_image" },
  };
}

/** Both scripts, because readers search for these titles in either. */
export function bookTitle(locale: Locale, book: Pick<Book, "title_ml" | "title_en">) {
  if (!book.title_en) return book.title_ml;
  return locale === "ml" ? `${book.title_ml} (${book.title_en})` : `${book.title_en} (${book.title_ml})`;
}

/** The book's own description; in English, a line built from its details when none is written. */
export function bookDescription(locale: Locale, book: Book) {
  if (locale === "ml" || book.description_en) return pick(locale, book.description_ml, book.description_en);
  const lead = leadContributor(book);
  const price = lowestPrice(book);
  const by = lead ? `${lead.role === "translator" ? ", translated by" : " by"} ${contributorName("en", lead)}` : "";
  const subject = book.collection ? ` ${book.collection.name_en}.` : "";
  const order =
    book.status === "forthcoming" ? "Forthcoming: reserve a copy on WhatsApp." : `${price ? `${formatPrice(price)}. ` : ""}Order on WhatsApp, posted anywhere in India.`;
  return `${book.title_en || book.title_ml}${by}. ${book.language} book.${subject} ${order}`;
}

// ---------------------------------------------------------------------------
// Structured data (schema.org)
// ---------------------------------------------------------------------------
type Json = Record<string, unknown>;

export const organizationLd = { "@type": "Organization", "@id": ORG_ID, name: ORG_NAME, url: SITE_URL };

/** For `dangerouslySetInnerHTML` on a JSON-LD script; escapes "<" so text cannot close the tag. */
export const ldHtml = (...items: Json[]) => ({
  __html: JSON.stringify({ "@context": "https://schema.org", "@graph": items }).replace(/</g, "\\u003c"),
});

export function siteLd(locale: Locale, settings: Settings): Json[] {
  return [
    {
      ...organizationLd,
      alternateName: ["Pillathaangi", "പിള്ളതാങ്ങി പൊത്തകം"],
      logo: `${SITE_URL}/brand/logo-square.png`,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "sales",
        telephone: `+${settings.whatsapp_number.replace(/\D/g, "")}`,
        areaServed: "IN",
        availableLanguage: ["Malayalam", "English"],
      },
      sameAs: settings.blogger_url ? [settings.blogger_url] : undefined,
    },
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: "Pillathaangi",
      alternateName: [ORG_NAME, "പിള്ളതാങ്ങി പൊത്തകം"],
      url: SITE_URL,
      inLanguage: ["ml", "en"],
      publisher: { "@id": ORG_ID },
    },
  ];
}

export function breadcrumbLd(locale: Locale, trail: { name: string; path: string }[]): Json {
  return {
    "@type": "BreadcrumbList",
    itemListElement: trail.map((t, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: t.name,
      item: `${SITE_URL}/${locale}${t.path}`,
    })),
  };
}

export function bookLd(locale: Locale, book: Book, reviews: Review[], summary: RatingSummary): Json {
  const url = `${SITE_URL}/${locale}/books/${book.slug}`;
  const people = (role: Book["contributors"][number]["role"]) => {
    const list = book.contributors.filter((c) => c.role === role && c.name_en !== "Author unknown");
    return list.length ? list.map((c) => ({ "@type": "Person", name: contributorName(locale, c) })) : undefined;
  };
  const images = [book.cover_path, ...book.images.map((i) => i.path)].map((p) => storageUrl(p)).filter(Boolean);
  const availability = (inStock: boolean) =>
    book.status === "forthcoming" ? "PreOrder" : inStock && book.status === "available" ? "InStock" : "OutOfStock";
  // A row still at ₹0 has no price yet.
  const priced = book.editions.filter((e) => e.price_inr > 0);

  return {
    "@type": ["Product", "Book"],
    "@id": `${url}#book`,
    url,
    name: pick(locale, book.title_ml, book.title_en),
    alternateName: (locale === "ml" ? book.title_en : book.title_ml) ?? undefined,
    description: snippet(bookDescription(locale, book), 500),
    image: images.length ? images : undefined,
    inLanguage: book.language === "Malayalam" ? "ml" : book.language,
    author: people("author"),
    translator: people("translator"),
    editor: people("editor"),
    isbn: book.isbn ?? undefined,
    datePublished: book.published_year ? String(book.published_year) : undefined,
    numberOfPages: book.editions.length === 1 ? (book.editions[0].pages ?? undefined) : undefined,
    publisher: organizationLd,
    offers: priced.length
      ? priced.map((e) => ({
          "@type": "Offer",
          name: pick(locale, e.label_ml, e.label_en) || undefined,
          url,
          price: e.price_inr,
          priceCurrency: "INR",
          availability: `https://schema.org/${availability(e.in_stock)}`,
          itemCondition: "https://schema.org/NewCondition",
          seller: { "@id": ORG_ID },
        }))
      : undefined,
    aggregateRating: summary.review_count
      ? { "@type": "AggregateRating", ratingValue: summary.average, reviewCount: summary.review_count }
      : undefined,
    review: reviews.length
      ? reviews.slice(0, 10).map((r) => ({
          "@type": "Review",
          author: { "@type": "Person", name: r.name },
          datePublished: r.created_at.slice(0, 10),
          reviewRating: { "@type": "Rating", ratingValue: r.rating, bestRating: 5 },
          reviewBody: r.body,
        }))
      : undefined,
  };
}
