import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import sanitizeHtml from "sanitize-html";
import { getSettings } from "./data";

export const BLOG_TAG = "blog";

export type BlogPost = {
  id: string;
  slug: string;
  title: string;
  published: string;
  updated: string;
  labels: string[];
  url: string;
  excerpt: string;
  image: string | null;
  html: string;
  readMinutes: number;
};

type FeedEntry = {
  id: { $t: string };
  title: { $t: string };
  content?: { $t: string };
  summary?: { $t: string };
  published: { $t: string };
  updated: { $t: string };
  category?: { term: string }[];
  link?: { rel: string; href: string }[];
  media$thumbnail?: { url: string };
};

/** Blogger image URLs carry a size segment (/s72-c/, /w400-h300/); ask for a bigger one. */
export function resizeBloggerImage(url: string, size = 1200) {
  return url
    .replace(/\/s\d+(-[a-z0-9-]+)?\//i, `/s${size}/`)
    .replace(/\/w\d+-h\d+(-[a-z0-9-]+)?\//i, `/s${size}/`)
    .replace(/=s\d+(-[a-z0-9-]+)?$/i, `=s${size}`)
    .replace(/=w\d+-h\d+(-[a-z0-9-]+)?$/i, `=s${size}`);
}

const BLOCK_TAG = /^<\/?(p|div|br|h[1-6]|ul|ol|li|table|thead|tbody|tr|td|th|blockquote|figure|figcaption|hr|pre)\b/i;
const URL_RE = /https?:\/\/[^\s<>"']+[^\s<>"'.,;:!?)\]]/g;

/** A line made only of emoji/symbols (e.g. "🌲🌲❤️🌲🌲") is a visual divider. */
const isDivider = (line: string) => {
  const t = line.trim();
  return t.length > 0 && t.length <= 60 && !/[\p{L}\p{N}]/u.test(t);
};

/**
 * Many posts are typed as plain text with line breaks, which the Blogger theme collapses
 * into one block. Restore them: inside text (not inside tags, links or <pre>), a newline
 * becomes <br>, emoji-only lines become centred dividers, and bare URLs become links.
 * Whitespace-only text between tags (normal HTML formatting) is left alone.
 */
export function restoreLineBreaks(html: string) {
  const parts = html.replace(/\r\n?/g, "\n").split(/(<[^>]+>)/);
  let inLink = 0;
  let inPre = 0;
  return parts
    .map((part, i) => {
      if (part.startsWith("<")) {
        if (/^<a\b/i.test(part)) inLink++;
        else if (/^<\/a>/i.test(part)) inLink = Math.max(0, inLink - 1);
        else if (/^<pre\b/i.test(part)) inPre++;
        else if (/^<\/pre>/i.test(part)) inPre = Math.max(0, inPre - 1);
        return part;
      }
      if (!part.trim() || inPre) return part;

      let text = part;
      // Newlines right next to a block tag are layout, not line breaks.
      if (i === 0 || BLOCK_TAG.test(parts[i - 1] ?? "")) text = text.replace(/^\n+/, "");
      if (i === parts.length - 1 || BLOCK_TAG.test(parts[i + 1] ?? "")) text = text.replace(/\n+$/, "");

      if (!inLink) text = text.replace(URL_RE, (u) => `<a href="${u}">${u}</a>`);
      return text
        .split("\n")
        .map((line) => (isDivider(line) ? `<span class="divider">${line.trim()}</span>` : line))
        .join("<br>")
        // A divider is a block already; the break after it would add a blank line.
        .replace(/(<span class="divider">[^<]*<\/span>)<br>/g, "$1");
    })
    .join("");
}

function cleanHtml(html: string) {
  return sanitizeHtml(restoreLineBreaks(html), {
    allowedTags: [
      ...sanitizeHtml.defaults.allowedTags.filter((t) => t !== "h1"),
      "img",
      "figure",
      "figcaption",
      "iframe",
    ],
    allowedAttributes: {
      a: ["href", "title", "target", "rel"],
      img: ["src", "alt", "title", "width", "height", "loading"],
      iframe: ["src", "width", "height", "allowfullscreen", "title"],
      span: ["class"],
      "*": ["lang", "style"],
    },
    allowedClasses: { span: ["divider"] },
    // Keep only alignment from Blogger's inline styles (centred text and images).
    allowedStyles: { "*": { "text-align": [/^(left|right|center|justify)$/] } },
    allowedIframeHostnames: ["www.youtube.com", "www.youtube-nocookie.com"],
    transformTags: {
      h1: "h2",
      img: (tagName, attribs) => ({
        tagName,
        attribs: { ...attribs, src: resizeBloggerImage(attribs.src ?? ""), loading: "lazy" },
      }),
      a: (tagName, attribs) => ({
        tagName,
        attribs: /^https?:/.test(attribs.href ?? "")
          ? { ...attribs, target: "_blank", rel: "noopener" }
          : attribs,
      }),
    },
    allowedSchemes: ["http", "https", "mailto", "tel"],
    // Drop empty styling <span>s; keep empty <div>/<p> (Blogger's blank-line spacers).
    exclusiveFilter: (frame) =>
      frame.tag === "span" && !frame.attribs.class && !frame.text.trim() && !frame.mediaChildren.length,
  });
}

const toText = (html: string) =>
  sanitizeHtml(html, { allowedTags: [], allowedAttributes: {} }).replace(/\s+/g, " ").trim();

/** ".../2026/10/5.html" → "2026-10-5" (Blogger reuses short names across months). */
function slugFromUrl(url: string, fallback: string) {
  const m = url.match(/\/(\d{4})\/(\d{2})\/([^/]+?)\.html$/);
  if (!m) return fallback;
  return `${m[1]}-${m[2]}-${decodeURIComponent(m[3])}`.toLowerCase().replace(/[^\p{L}\p{N}-]+/gu, "-");
}

function normalise(e: FeedEntry): BlogPost {
  const url = e.link?.find((l) => l.rel === "alternate")?.href ?? "";
  const id = e.id.$t.split(".post-").pop() ?? e.id.$t;
  const raw = e.content?.$t ?? e.summary?.$t ?? "";
  const text = toText(raw);
  const firstImg = raw.match(/<img[^>]+src="([^"]+)"/i)?.[1] ?? e.media$thumbnail?.url ?? null;
  return {
    id,
    slug: slugFromUrl(url, id),
    title: e.title.$t || "Untitled",
    published: e.published.$t,
    updated: e.updated.$t,
    labels: (e.category ?? []).map((c) => c.term),
    url,
    excerpt: text.length > 220 ? `${text.slice(0, 217).trimEnd()}…` : text,
    image: firstImg ? resizeBloggerImage(firstImg, 800) : null,
    html: cleanHtml(raw),
    readMinutes: Math.max(1, Math.round(text.split(" ").length / 180)),
  };
}

/** Latest posts from the Blogger feed. Returns null when the blog can't be reached. */
export async function getBlogPosts(): Promise<BlogPost[] | null> {
  "use cache";
  cacheLife("hours");
  cacheTag(BLOG_TAG);

  const { blogger_url } = await getSettings();
  if (!blogger_url) return [];
  const base = `${blogger_url.replace(/\/+$/, "")}/feeds/posts/default?alt=json`;
  const PAGE = 150; // Blogger's per-request maximum
  const entries: FeedEntry[] = [];
  try {
    for (let start = 1; start <= 1000; start += PAGE) {
      const res = await fetch(`${base}&max-results=${PAGE}&start-index=${start}`, { signal: AbortSignal.timeout(10000) });
      if (!res.ok) return entries.length ? entries.map(normalise) : null;
      const json = (await res.json()) as { feed?: { entry?: FeedEntry[] } };
      const page = json.feed?.entry ?? [];
      entries.push(...page);
      if (page.length < PAGE) break;
    }
    return entries.map(normalise);
  } catch {
    return entries.length ? entries.map(normalise) : null;
  }
}

export async function getBlogPost(slug: string): Promise<BlogPost | null> {
  const posts = await getBlogPosts();
  return posts?.find((p) => p.slug === slug) ?? null;
}

export type ArchiveMonth = { key: string; year: number; month: number; count: number };

/** Posts per month, newest first: [{ key: "2026-10", year: 2026, month: 10, count: 4 }, …]. */
export function archiveMonths(posts: Pick<BlogPost, "published">[]): ArchiveMonth[] {
  const counts = new Map<string, number>();
  for (const p of posts) {
    const key = p.published.slice(0, 7);
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  return [...counts.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([key, count]) => ({ key, year: Number(key.slice(0, 4)), month: Number(key.slice(5, 7)), count }));
}

/** Newer and older neighbours of a post (the feed is newest first). */
export async function getAdjacentPosts(slug: string) {
  const posts = (await getBlogPosts()) ?? [];
  const i = posts.findIndex((p) => p.slug === slug);
  return {
    newer: i > 0 ? posts[i - 1] : null,
    older: i >= 0 && i < posts.length - 1 ? posts[i + 1] : null,
  };
}
