import Image from "next/image";
import type { CSSProperties } from "react";
import { storageUrl } from "@/lib/supabase/env";
import { contributorName, leadContributor } from "@/lib/format";
import { fitToWidth } from "@/lib/lettering";
import { kara } from "@/lib/kara";
import type { Book } from "@/lib/types";

type CoverBook = Pick<Book, "title_ml" | "title_en" | "cover_path" | "sort_order" | "contributors"> & {
  collection?: { slug: string; name_ml?: string | null } | null;
  editions?: Pick<Book["editions"][number], "pages">[];
};

/** The series sets every title at one size; a title steps down only when its longest word cannot fit. */
function titleSize(title: string) {
  // The units were measured in Manjari; the bold book serif sets about a fifth wider.
  return Math.min(10.5, fitToWidth(title, 78, false) * 0.8);
}

/**
 * The real cover photo when one is uploaded; otherwise the house title page:
 * paper bound in the collection's colour, the title set in the book serif, the author at the foot.
 */
export function BookCover({
  book,
  priority = false,
  sizes = "(min-width: 1024px) 280px, 45vw",
  lift = true,
}: {
  book: CoverBook;
  priority?: boolean;
  sizes?: string;
  /** A small rise on hover; off for thumbnails. */
  lift?: boolean;
}) {
  const src = storageUrl(book.cover_path);
  const frame = `relative aspect-[2/3] w-full overflow-hidden ${lift ? "book-lift" : ""}`;

  if (src) {
    return (
      <div className={`${frame} border border-rule bg-paper-2`}>
        <Image src={src} alt={book.title_en ?? book.title_ml} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  const k = kara(book.collection?.slug);
  const author = leadContributor(book);

  return (
    <div
      className={`${frame} @container`}
      role="img"
      aria-label={book.title_en ?? book.title_ml}
      style={{ "--bind": k.solid } as CSSProperties}
    >
      <div aria-hidden className="house-cover">
        <span className="house-cover-band" />
        <div className="house-cover-body">
          {book.collection?.name_ml && (
            <p lang="ml" className="mb-[6cqw] hidden font-body text-[5.2cqw] leading-snug text-muted @min-[9rem]:block">
              {book.collection.name_ml}
            </p>
          )}
          <p
            lang="ml"
            className="leading-[1.3] font-bold text-ink [overflow-wrap:normal]"
            style={{ fontSize: `${titleSize(book.title_ml)}cqw` }}
          >
            {book.title_ml}
          </p>
          <span className="house-cover-rule mt-[8cqw] hidden w-[30cqw] @min-[7rem]:block" />
          {author && (
            <p lang="ml" className="mt-[6cqw] hidden font-body text-[6.2cqw] leading-snug text-ink-2 @min-[9rem]:block">
              {contributorName("ml", author)}
            </p>
          )}
          <p lang="ml" className="mt-auto hidden pt-[5cqw] font-display text-[5.6cqw] font-bold text-[var(--bind)] @min-[9rem]:block">പിള്ളതാങ്ങി</p>
        </div>
      </div>
    </div>
  );
}
