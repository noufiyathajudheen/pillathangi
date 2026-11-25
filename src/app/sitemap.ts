import type { MetadataRoute } from "next";
import { getBooks, getCollections, getEvents } from "@/lib/data";
import { getBlogPosts } from "@/lib/blogger";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [books, collections, events, posts] = await Promise.all([getBooks(), getCollections(), getEvents(), getBlogPosts()]);

  const both = (path: string, extra: Partial<MetadataRoute.Sitemap[number]> = {}): MetadataRoute.Sitemap[number] => ({
    url: `${SITE_URL}/ml${path}`,
    alternates: { languages: { ml: `${SITE_URL}/ml${path}`, en: `${SITE_URL}/en${path}` } },
    ...extra,
  });

  return [
    both("", { priority: 1 }),
    both("/books", { priority: 0.9 }),
    both("/collections"),
    both("/journal"),
    both("/events"),
    both("/about"),
    both("/how-to-order"),
    ...books.map((b) => both(`/books/${b.slug}`, { lastModified: b.updated_at, priority: 0.8 })),
    ...collections.map((c) => both(`/collections/${c.slug}`)),
    ...events.map((e) => both(`/events/${e.slug}`)),
    ...(posts ?? []).map((p) => both(`/journal/${p.slug}`, { lastModified: p.updated })),
  ];
}
