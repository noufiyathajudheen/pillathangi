"use client";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { PostCard } from "./post-card";
import type { BlogPost } from "@/lib/blogger";
import type { Locale } from "@/lib/types";

type ListPost = Omit<BlogPost, "html">;
const PAGE = 12;

/** Journal list with label filter and "show more" paging. */
export function JournalList({ posts, locale }: { posts: ListPost[]; locale: Locale }) {
  const t = getDictionary(locale);
  const [label, setLabel] = useState<string | null>(null);
  const [shown, setShown] = useState(PAGE);
  const pathname = usePathname();
  const month = useSearchParams().get("m"); // "2026-10" from the archive
  const monthLabel = month
    ? new Intl.DateTimeFormat(locale === "ml" ? "ml-IN" : "en-IN", { month: "long", year: "numeric", timeZone: "UTC" }).format(
        new Date(`${month}-01T00:00:00Z`),
      )
    : null;

  const labels = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of posts) for (const l of p.labels) counts.set(l, (counts.get(l) ?? 0) + 1);
    return [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 8).map(([l]) => l);
  }, [posts]);

  const filtered = posts
    .filter((p) => !label || p.labels.includes(label))
    .filter((p) => !month || p.published.startsWith(month));
  const [lead, ...rest] = filtered;

  return (
    <>
      {monthLabel && (
        <p className="mb-10 flex flex-wrap items-center gap-x-6 gap-y-1 border-y border-rule bg-paper-2 px-5 pt-3 pb-2">
          {locale === "ml" ? `${monthLabel}-ലെ ലേഖനങ്ങൾ (${filtered.length})` : `Posts from ${monthLabel} (${filtered.length})`}
          <Link href={pathname} className="ml-auto inline-flex min-h-11 items-center link-underline">{locale === "ml" ? "എല്ലാം കാണുക" : "Show all"}</Link>
        </p>
      )}
      {labels.length > 0 && (
        <div className="mb-10 flex gap-8 overflow-x-auto border-b border-rule [scrollbar-width:none]" role="tablist">
          {[null, ...labels].map((l) => (
            <button
              key={l ?? "all"}
              type="button"
              onClick={() => {
                setLabel(l);
                setShown(PAGE);
              }}
              aria-selected={label === l}
              role="tab"
              className="tab text-lg"
            >
              {l ?? t.journal.all}
            </button>
          ))}
        </div>
      )}
      {lead && (
        <div className="grid gap-10">
          <PostCard post={lead} locale={locale} large={Boolean(lead.image)} />
          <div className="divide-y divide-rule border-t border-rule [&>*]:py-7">
            {rest.slice(0, 3).map((p) => (
              <PostCard key={p.id} post={p} locale={locale} />
            ))}
          </div>
        </div>
      )}
      {rest.length > 3 && (
        <div className="divide-y divide-rule [&>*]:py-7">
          {rest.slice(3, shown).map((p) => (
            <PostCard key={p.id} post={p} locale={locale} />
          ))}
        </div>
      )}
      {rest.length > shown && (
        <div className="mt-14">
          <button type="button" onClick={() => setShown((n) => n + PAGE)} className="btn btn-outline">
            {locale === "ml" ? "കൂടുതൽ കാണുക" : "Show more"}
          </button>
        </div>
      )}
    </>
  );
}
