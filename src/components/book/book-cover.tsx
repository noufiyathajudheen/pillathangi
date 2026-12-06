import Image from "next/image";
import { storageUrl } from "@/lib/supabase/env";
import { contributorName, leadContributor } from "@/lib/format";
import { fitToWidth } from "@/lib/lettering";
import { kara } from "@/lib/kara";
import type { Book } from "@/lib/types";

type CoverBook = Pick<Book, "title_ml" | "title_en" | "cover_path" | "sort_order" | "contributors"> & {
  collection?: { slug: string } | null;
  editions?: Pick<Book["editions"][number], "pages">[];
};

/** The series letters every title at one size; a title steps down only when its longest word cannot fit. */
function titleSize(title: string) {
  // The book serif sets about a fifth wider than the Manjari the letter units were measured in.
  const fit = fitToWidth(title, 60, false);
  return Math.min(9.4, fit);
}

/**
 * The real cover photo when one is uploaded; otherwise a cover from the house series:
 * cloth in the collection's colour inside a double foil frame, lettered in the centre.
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
  /** A cast shadow and hover lift; off for thumbnails. */
  lift?: boolean;
}) {
  const src = storageUrl(book.cover_path);
  const frame = `relative aspect-[2/3] w-full overflow-hidden ${lift ? "book-shadow" : ""}`;

  if (src) {
    return (
      <div className={`${frame} bg-panel`}>
        <Image src={src} alt={book.title_en ?? book.title_ml} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  const k = kara(book.collection?.slug);
  const author = leadContributor(book);

  return (
    <div className={`${frame} @container`} role="img" aria-label={book.title_en ?? book.title_ml} style={{ background: k.solid }}>
      <div aria-hidden className="house-cover">
        <p lang="ml" className="hidden leading-[1.36] text-gold-light @min-[7rem]:block [overflow-wrap:anywhere]" style={{ fontSize: `${titleSize(book.title_ml)}cqw` }}>
          {book.title_ml}
        </p>
        {book.title_en && <p className="mt-[4cqw] hidden text-[5.6cqw] leading-snug text-white/85 italic @min-[9rem]:block">{book.title_en}</p>}
        <span className="mt-[7cqw] hidden h-px w-[20cqw] bg-gold-light @min-[9rem]:block" />
        {author && (
          <p lang="ml" className="mt-auto hidden text-[5.4cqw] leading-snug text-gold-light @min-[9rem]:block">
            {contributorName("ml", author)}
          </p>
        )}
      </div>
    </div>
  );
}
