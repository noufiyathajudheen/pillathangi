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

export function PostCard({ post, locale, large = false }: { post: Omit<BlogPost, "html">; locale: Locale; large?: boolean }) {
  const t = getDictionary(locale);
  return (
    <Link
      href={`/${locale}/journal/${post.slug}`}
      className={large ? "group grid content-start gap-6" : "group flex items-start justify-between gap-5 sm:gap-8"}
    >
      {large && post.image && <PostImage src={post.image} className="aspect-[16/10]" />}
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h3
          className={`leading-snug decoration-gold underline-offset-4 group-hover:underline ${large ? "text-[clamp(1.75rem,2.6vw,2.25rem)]" : "text-xl"}`}
        >
          {post.title}
        </h3>
        <p className="mt-1 text-sm text-muted">
          {post.labels[0] && <span className="mr-2 text-forest">{post.labels[0]}</span>}
          {formatDate(post.published, locale)} · {t.journal.minRead(post.readMinutes)}
        </p>
        <p className={`mt-2 ${large ? "line-clamp-4 max-w-prose text-lg" : "line-clamp-2 max-w-prose"}`}>{tidy(post.excerpt)}</p>
      </div>
      {!large && post.image && <PostImage src={post.image} className="aspect-square w-24 shrink-0 sm:w-32" />}
    </Link>
  );
}
