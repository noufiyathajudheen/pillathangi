import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import { PostImage } from "./post-image";
import type { BlogPost } from "@/lib/blogger";
import type { Locale } from "@/lib/types";

/** Blog excerpts often open with decorative emoji and bare links; a preview reads better without them. */
const tidy = (s: string) =>
  s
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[\p{Extended_Pictographic}️]/gu, "")
    .replace(/\s+/g, " ")
    .trim();

/** Cut at a word boundary, so the preview ends on a whole word and an ellipsis instead of a clipped line. */
const clip = (s: string, n: number) => (s.length <= n ? s : `${s.slice(0, s.lastIndexOf(" ", n) > 0 ? s.lastIndexOf(" ", n) : n)}…`);

export function PostCard({
  post,
  locale,
  large = false,
  priority = false,
}: {
  post: Omit<BlogPost, "html">;
  locale: Locale;
  large?: boolean;
  /** The first picture on the page loads eagerly. */
  priority?: boolean;
}) {
  const t = getDictionary(locale);
  return (
    <Link
      href={`/${locale}/journal/${post.slug}`}
      className={large ? "group grid content-start gap-6" : "group flex items-start justify-between gap-5 sm:gap-8"}
    >
      {large && post.image && <PostImage src={post.image} className="aspect-[16/10]" priority={priority} />}
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h3
          className={`decoration-accent decoration-1 underline-offset-[0.18em] group-hover:underline ${large ? "text-[clamp(1.75rem,1.6vw+1rem,2.5rem)] leading-[1.15]" : "text-[1.25rem] leading-snug"}`}
        >
          {post.title}
        </h3>
        <p className="mt-2 text-sm text-muted">
          {post.labels[0] && <span className="mr-3 text-accent">{post.labels[0]}</span>}
          <span className="mr-3">{formatDate(post.published, locale)}</span>
          <span>{t.journal.minRead(post.readMinutes)}</span>
        </p>
        <p className={`mt-3 max-w-prose text-ink-2 ${large ? "text-lg" : ""}`}>{clip(tidy(post.excerpt), large ? 260 : 120)}</p>
      </div>
      {!large && post.image && <PostImage src={post.image} className="aspect-square w-24 shrink-0 sm:w-28" />}
    </Link>
  );
}
