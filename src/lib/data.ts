import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { hasSupabase } from "./supabase/env";
import { publicClient } from "./supabase/public";
import type {
  Book,
  Collection,
  RatingSummary,
  Review,
  Settings,
  SiteEvent,
} from "./types";
import localBooks from "../../data/books.json";
import localSite from "../../data/site.json";

/** Cache tags — admin server actions call updateTag() with these after a change. */
export const TAGS = {
  books: "books",
  collections: "collections",
  events: "events",
  reviews: "reviews",
  settings: "settings",
} as const;

const BOOK_SELECT =
  "*, contributors:book_contributors(*), editions:book_editions(*), images:book_images(*), collection:collections(slug,name_ml,name_en)";

const bySort = <T extends { sort_order: number }>(a: T, b: T) => a.sort_order - b.sort_order;

function normaliseBook(row: Book): Book {
  return {
    ...row,
    contents: Array.isArray(row.contents) ? row.contents : [],
    contributors: [...(row.contributors ?? [])].sort(bySort),
    editions: [...(row.editions ?? [])].sort(bySort),
    images: [...(row.images ?? [])].sort(bySort),
  };
}

// ---------------------------------------------------------------------------
// Local fallback (no Supabase configured yet): data/books.json + data/site.json
// ---------------------------------------------------------------------------
type LocalBook = (typeof localBooks)[number];

function localCollections(): Collection[] {
  return localSite.collections.map((c) => ({ ...c, id: c.slug, image_path: null }));
}

function fromLocal(b: LocalBook): Book {
  const col = localSite.collections.find((c) => c.slug === b.collection) ?? null;
  return {
    id: b.slug,
    slug: b.slug,
    title_ml: b.title_ml,
    title_en: b.title_en,
    subtitle_ml: b.subtitle_ml,
    subtitle_en: b.subtitle_en,
    description_ml: b.description_ml,
    description_en: b.description_en,
    contents: [],
    language: b.language,
    binding: b.binding,
    published_year: b.published_year,
    isbn: null,
    status: b.status as Book["status"],
    is_published: b.is_published,
    cover_path: null,
    collection_id: col?.slug ?? null,
    sort_order: b.sort_order,
    created_at: "2026-11-23T00:00:00Z",
    updated_at: "2026-11-23T00:00:00Z",
    contributors: b.contributors as Book["contributors"],
    editions: b.editions.map((e, i) => ({ ...e, id: `${b.slug}-${i}` })) as Book["editions"],
    images: [],
    collection: col ? { slug: col.slug, name_ml: col.name_ml, name_en: col.name_en } : null,
  };
}

// ---------------------------------------------------------------------------
// Books
// ---------------------------------------------------------------------------
export async function getBooks(): Promise<Book[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.books);

  if (!hasSupabase) return localBooks.filter((b) => b.is_published).map(fromLocal);

  const { data, error } = await publicClient()
    .from("books")
    .select(BOOK_SELECT)
    .eq("is_published", true)
    .order("sort_order");
  if (error) throw new Error(`getBooks: ${error.message}`);
  return (data as Book[]).map(normaliseBook);
}

export async function getBook(slug: string): Promise<Book | null> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.books);

  const books = await getBooks();
  return books.find((b) => b.slug === slug) ?? null;
}

export async function getFeaturedBook(): Promise<Book | null> {
  const [books, settings] = await Promise.all([getBooks(), getSettings()]);
  return (
    books.find((b) => b.slug === settings.featured_book_slug) ??
    books.find((b) => b.status === "available") ??
    null
  );
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------
export async function getCollections(): Promise<Collection[]> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.collections);

  if (!hasSupabase) return localCollections();

  const { data, error } = await publicClient().from("collections").select("*").order("sort_order");
  if (error) throw new Error(`getCollections: ${error.message}`);
  return data as Collection[];
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
const DEFAULT_SETTINGS: Settings = {
  ...localSite.settings,
  featured_book_slug: localBooks.find((b) => b.is_featured)?.slug ?? null,
};

export async function getSettings(): Promise<Settings> {
  "use cache";
  cacheLife("days");
  cacheTag(TAGS.settings);

  if (!hasSupabase) return DEFAULT_SETTINGS;

  const { data, error } = await publicClient().from("settings").select("key, value");
  if (error) throw new Error(`getSettings: ${error.message}`);
  const stored = Object.fromEntries(data.map((r) => [r.key, r.value]));
  return { ...DEFAULT_SETTINGS, ...stored } as Settings;
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function getReviews(bookId: string): Promise<{ reviews: Review[]; summary: RatingSummary }> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.reviews);

  const empty: RatingSummary = { review_count: 0, average: 0, stars: [0, 0, 0, 0, 0] };
  if (!hasSupabase) return { reviews: [], summary: empty };

  const { data, error } = await publicClient()
    .from("reviews")
    // Explicit columns: visitors are not allowed to read ip_hash.
    .select("id, book_id, name, town, role, rating, body, status, created_at")
    .eq("book_id", bookId)
    .eq("status", "approved")
    .order("created_at", { ascending: false });
  if (error) throw new Error(`getReviews: ${error.message}`);

  const reviews = data as Review[];
  if (reviews.length === 0) return { reviews, summary: empty };
  const stars: RatingSummary["stars"] = [0, 0, 0, 0, 0];
  for (const r of reviews) stars[r.rating - 1]++;
  const average = Math.round((reviews.reduce((s, r) => s + r.rating, 0) / reviews.length) * 10) / 10;
  return { reviews, summary: { review_count: reviews.length, average, stars } };
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
export async function getEvents(): Promise<SiteEvent[]> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.events);

  if (!hasSupabase) return [];

  const { data, error } = await publicClient()
    .from("events")
    .select("*")
    .eq("is_published", true)
    .order("starts_at", { ascending: true });
  if (error) throw new Error(`getEvents: ${error.message}`);
  return data as SiteEvent[];
}

/** Upcoming (soonest first) and past (latest first). Cached hourly, so "now" moves on its own. */
export async function getEventsSplit(): Promise<{ upcoming: SiteEvent[]; past: SiteEvent[] }> {
  "use cache";
  cacheLife("hours");
  cacheTag(TAGS.events);

  const all = await getEvents();
  const now = Date.now();
  const end = (e: SiteEvent) => new Date(e.ends_at ?? e.starts_at).getTime();
  return {
    upcoming: all.filter((e) => end(e) >= now),
    past: all.filter((e) => end(e) < now).reverse(),
  };
}

export async function getEvent(slug: string): Promise<SiteEvent | null> {
  const events = await getEvents();
  return events.find((e) => e.slug === slug) ?? null;
}
