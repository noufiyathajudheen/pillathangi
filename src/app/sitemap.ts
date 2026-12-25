import type { MetadataRoute } from "next";
import { getBooks, getCollections, getEvents } from "@/lib/data";
import { getBlogPosts } from "@/lib/blogger";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [books, collections, events, posts] = await Promise.all([getBooks(), getCollections(), getEvents(), getBlogPosts()]);

  // One entry per language, each listing both versions, as Google asks for translated pages.
  const both = (path: string, lastModified?: string): MetadataRoute.Sitemap => {
    const ml = `${SITE_URL}/ml${path}`;
    const en = `${SITE_URL}/en${path}`;
    return [ml, en].map((url) => ({ url, lastModified, alternates: { languages: { ml, en, "x-default": ml } } }));
  };

  return [
    ...["", "/books", "/collections", "/journal", "/events", "/about", "/how-to-order"].flatMap((p) => both(p)),
    ...books.flatMap((b) => both(`/books/${b.slug}`, b.updated_at)),
    ...collections.flatMap((c) => both(`/collections/${c.slug}`)),
    ...events.flatMap((e) => both(`/events/${e.slug}`)),
    // Posts are written in Malayalam only; the /en address is a copy with /ml as its canonical.
    ...(posts ?? []).map((p) => ({ url: `${SITE_URL}/ml/journal/${p.slug}`, lastModified: p.updated })),
  ];
}
