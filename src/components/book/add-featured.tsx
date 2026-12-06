"use client";
import { useCart } from "@/stores/cart";
import type { Book } from "@/lib/types";

/** One-press add for the book of the month. Only rendered when the book has a single in-stock price. */
export function AddFeatured({
  book,
  cover,
  label,
}: {
  book: Pick<Book, "slug" | "title_ml" | "title_en" | "editions">;
  cover: string | null;
  label: string;
}) {
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const e = book.editions[0];
  return (
    <button
      type="button"
      className="btn btn-gold max-sm:w-full max-sm:px-4 sm:px-8"
      onClick={() => {
        add({
          editionId: e.id,
          bookSlug: book.slug,
          title_ml: book.title_ml,
          title_en: book.title_en,
          label_ml: e.label_ml,
          label_en: e.label_en,
          price: e.price_inr,
          cover,
        });
        setOpen(true);
      }}
    >
      {label}
    </button>
  );
}
