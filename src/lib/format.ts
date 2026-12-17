import type { Book, Contributor, Edition, Locale } from "./types";

export const formatPrice = (n: number) => `₹${n.toLocaleString("en-IN")}`;

/** Malayalam is primary; English falls back to Malayalam when no English text exists. */
export const pick = (locale: Locale, ml: string | null | undefined, en: string | null | undefined) =>
  (locale === "en" ? en || ml : ml || en) ?? "";

/** The "other" title shown in italics under the main one. */
export const secondaryTitle = (locale: Locale, book: Pick<Book, "title_ml" | "title_en">) =>
  locale === "en" ? book.title_ml : book.title_en;

export const primaryTitle = (locale: Locale, book: Pick<Book, "title_ml" | "title_en">) =>
  pick(locale, book.title_ml, book.title_en);

export const contributorName = (locale: Locale, c: Contributor) => pick(locale, c.name_ml, c.name_en);

/** Main name shown on cards: the author unless unknown, else the translator. */
export function leadContributor(book: Pick<Book, "contributors">): Contributor | null {
  const author = book.contributors.find((c) => c.role === "author" && c.name_en !== "Author unknown");
  return author ?? book.contributors.find((c) => c.role === "translator") ?? book.contributors[0] ?? null;
}

export const lowestPrice = (book: Pick<Book, "editions">) =>
  book.editions.length ? Math.min(...book.editions.map((e) => e.price_inr)) : null;

export const editionLabel = (locale: Locale, e: Pick<Edition, "label_ml" | "label_en">) =>
  pick(locale, e.label_ml, e.label_en);

/**
 * Dates are assembled from their parts in a fixed order, so the server (Node's ICU) and the
 * browser (its own ICU) print the same string and hydration matches.
 */
export function formatDate(iso: string, locale: Locale, opts?: Intl.DateTimeFormatOptions) {
  const parts = new Intl.DateTimeFormat(locale === "ml" ? "ml-IN" : "en-IN", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "Asia/Kolkata",
    ...opts,
  }).formatToParts(new Date(iso));
  const get = (type: Intl.DateTimeFormatPartTypes) => parts.find((p) => p.type === type)?.value ?? "";
  const weekday = get("weekday");
  const date = locale === "ml" ? `${get("year")}, ${get("month")} ${get("day")}` : `${get("day")} ${get("month")} ${get("year")}`;
  return weekday ? `${weekday}, ${date}` : date;
}

/** Text normalisation for search: case-insensitive, strips zero-width joiners and punctuation. */
export const normaliseSearch = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFC")
    .replace(/[‌‍]/g, "")
    .replace(/[^\p{L}\p{M}\p{N}]+/gu, " ")
    .trim();

export const slugify = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
