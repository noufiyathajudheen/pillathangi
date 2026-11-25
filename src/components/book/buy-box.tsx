"use client";
import { useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { editionLabel, formatPrice, pick } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { useCart } from "@/stores/cart";
import { IconMinus, IconPlus, IconWhatsApp } from "@/components/icons";
import type { Book, Locale } from "@/lib/types";

type Props = {
  locale: Locale;
  book: Pick<Book, "slug" | "title_ml" | "title_en" | "status" | "editions">;
  cover: string | null;
  whatsappNumber: string;
};

export function BuyBox({ locale, book, cover, whatsappNumber }: Props) {
  const t = getDictionary(locale);
  const add = useCart((s) => s.add);
  const setOpen = useCart((s) => s.setOpen);
  const firstInStock = book.editions.find((e) => e.in_stock) ?? book.editions[0];
  const [editionId, setEditionId] = useState(firstInStock?.id);
  const [qty, setQty] = useState(1);
  const edition = book.editions.find((e) => e.id === editionId);
  const title = pick(locale, book.title_ml, book.title_en);

  if (book.status === "forthcoming" || !edition) {
    return (
      <div className="space-y-4">
        <p className="text-sm text-muted">{t.book.forthcomingNote}</p>
        <a href={waLink(whatsappNumber, t.whatsapp.reserve(title))} target="_blank" rel="noopener" className="btn btn-outline w-full">
          <IconWhatsApp className="text-whatsapp" />
          {t.book.reserveWhatsApp}
        </a>
      </div>
    );
  }

  const available = edition.in_stock && book.status !== "out_of_stock";
  const label = edition.label_ml || edition.label_en ? editionLabel(locale, edition) : null;
  const single = `${title}${label ? ` (${label})` : ""} x ${qty} = ${formatPrice(edition.price_inr * qty)}`;

  return (
    <div className="space-y-4">
      <div className="flex items-baseline gap-3">
        <p className="font-serif text-4xl tabular-nums">{formatPrice(edition.price_inr)}</p>
        <p className="text-xs text-muted">{available ? t.book.inStock : t.book.outOfStock}</p>
      </div>

      {book.editions.length > 1 && (
        <fieldset>
          <legend className="mb-2 text-xs text-muted">{t.book.edition}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {book.editions.map((e) => (
              <label
                key={e.id}
                className={`flex cursor-pointer items-center justify-between gap-2 border px-3 py-2 text-sm ${e.id === editionId ? "border-forest bg-forest/5" : "border-line hover:border-ink"} ${e.in_stock ? "" : "opacity-50"}`}
              >
                <span className="flex items-center gap-2">
                  <input
                    type="radio"
                    name="edition"
                    value={e.id}
                    checked={e.id === editionId}
                    onChange={() => setEditionId(e.id)}
                    className="accent-forest"
                  />
                  {editionLabel(locale, e)}
                </span>
                <span className="tabular-nums">{formatPrice(e.price_inr)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex gap-3">
        <div className="flex items-center border border-line" aria-label={t.book.quantity}>
          <button type="button" className="grid size-11 place-items-center" aria-label="−" onClick={() => setQty((q) => Math.max(1, q - 1))}>
            <IconMinus />
          </button>
          <span className="w-8 text-center tabular-nums" aria-live="polite">{qty}</span>
          <button type="button" className="grid size-11 place-items-center" aria-label="+" onClick={() => setQty((q) => Math.min(99, q + 1))}>
            <IconPlus />
          </button>
        </div>
        <button
          type="button"
          disabled={!available}
          className="btn btn-primary flex-1"
          onClick={() => {
            add(
              {
                editionId: edition.id,
                bookSlug: book.slug,
                title_ml: book.title_ml,
                title_en: book.title_en,
                label_ml: edition.label_ml,
                label_en: edition.label_en,
                price: edition.price_inr,
                cover,
              },
              qty,
            );
            setOpen(true);
          }}
        >
          {t.book.addToCart}
        </button>
      </div>
      <a
        href={waLink(whatsappNumber, t.whatsapp.single(single))}
        target="_blank"
        rel="noopener"
        className={`btn btn-outline w-full ${available ? "" : "pointer-events-none opacity-50"}`}
      >
        <IconWhatsApp className="text-whatsapp" />
        {t.book.orderWhatsApp}
      </a>
    </div>
  );
}
