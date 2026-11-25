import Image from "next/image";
import { storageUrl } from "@/lib/supabase/env";
import { contributorName, leadContributor } from "@/lib/format";
import type { Book } from "@/lib/types";

const PALETTE = [
  { bg: "bg-forest", text: "text-cream", rule: "border-cream/40" },
  { bg: "bg-forest-deep", text: "text-cream", rule: "border-cream/40" },
  { bg: "bg-sand", text: "text-ink", rule: "border-ink/25" },
  { bg: "bg-mint", text: "text-ink", rule: "border-ink/25" },
  { bg: "bg-sage", text: "text-cream", rule: "border-cream/40" },
];

type CoverBook = Pick<Book, "title_ml" | "title_en" | "cover_path" | "sort_order" | "contributors">;

/**
 * The real cover photo when one is uploaded; otherwise the designed placeholder
 * from the proposal (title and author set on a palette colour).
 */
export function BookCover({
  book,
  size = "md",
  priority = false,
  sizes = "(min-width: 1024px) 220px, 45vw",
}: {
  book: CoverBook;
  size?: "sm" | "md" | "lg";
  priority?: boolean;
  sizes?: string;
}) {
  const src = storageUrl(book.cover_path);
  const frame = "relative aspect-[2/3] w-full overflow-hidden shadow-[0_8px_20px_-8px_rgba(31,42,36,0.45)]";

  if (src) {
    return (
      <div className={frame}>
        <Image src={src} alt={book.title_en ?? book.title_ml} fill sizes={sizes} priority={priority} className="object-cover" />
      </div>
    );
  }

  const p = PALETTE[(book.sort_order - 1 + PALETTE.length) % PALETTE.length];
  const author = leadContributor(book);
  const t = {
    sm: { brand: "text-[6px]", ml: "text-[11px]", en: "text-[8px]", by: "text-[7px]", pad: "p-1.5", inner: "p-1.5" },
    md: { brand: "text-[8px]", ml: "text-sm", en: "text-[10px]", by: "text-[9px]", pad: "p-2", inner: "p-2.5" },
    lg: { brand: "text-xs", ml: "text-2xl", en: "text-base", by: "text-sm", pad: "p-4", inner: "p-5" },
  }[size];

  return (
    <div className={`${frame} ${p.bg} ${p.text} ${t.pad}`} role="img" aria-label={book.title_en ?? book.title_ml}>
      <div className={`flex h-full flex-col items-center border ${p.rule} ${t.inner} text-center`}>
        <p className={`font-serif tracking-[0.2em] uppercase opacity-80 ${t.brand}`}>Pillathaangi</p>
        <div className="flex flex-1 flex-col items-center justify-center gap-1.5">
          <span className={`flex w-1/2 items-center gap-1 opacity-60 ${t.brand}`} aria-hidden>
            <span className={`h-px flex-1 border-t ${p.rule}`} />◇<span className={`h-px flex-1 border-t ${p.rule}`} />
          </span>
          <p lang="ml" className={`font-ml-serif leading-snug font-medium ${t.ml}`}>
            {book.title_ml}
          </p>
          {book.title_en && <p className={`font-serif leading-tight italic opacity-85 ${t.en}`}>{book.title_en}</p>}
        </div>
        {author && (
          <p lang="ml" className={`font-ml-serif opacity-90 ${t.by}`}>
            {contributorName("ml", author)}
          </p>
        )}
      </div>
    </div>
  );
}
