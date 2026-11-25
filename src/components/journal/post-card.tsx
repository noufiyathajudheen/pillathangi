import Link from "next/link";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import type { BlogPost } from "@/lib/blogger";
import type { Locale } from "@/lib/types";

export function PostCard({ post, locale, large = false }: { post: Omit<BlogPost, "html">; locale: Locale; large?: boolean }) {
  const t = getDictionary(locale);
  return (
    <Link href={`/${locale}/journal/${post.slug}`} className={`group grid gap-4 ${large ? "" : "grid-cols-[96px_1fr] sm:grid-cols-[120px_1fr]"}`}>
      <div className={`overflow-hidden bg-panel ${large ? "aspect-[16/10]" : "aspect-square"}`}>
        {post.image && (
          // Blogger-hosted images: plain <img> avoids proxying hundreds of remote sizes.
          // eslint-disable-next-line @next/next/no-img-element
          <img src={post.image} alt="" loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.02]" />
        )}
      </div>
      <div className="min-w-0 space-y-1.5">
        <p className="text-xs text-muted">
          {post.labels[0] && <span className="mr-2 text-forest">{post.labels[0]}</span>}
          {formatDate(post.published, locale)} · {t.journal.minRead(post.readMinutes)}
        </p>
        <h3 className={`font-serif leading-snug group-hover:underline ${large ? "text-2xl" : "text-lg"}`}>{post.title}</h3>
        <p className={`text-sm text-muted ${large ? "line-clamp-3" : "line-clamp-2"}`}>{post.excerpt}</p>
      </div>
    </Link>
  );
}
