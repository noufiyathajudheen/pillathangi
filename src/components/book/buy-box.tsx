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
      <div className="space-y-5">
        <p className="text-lg">{t.book.forthcomingNote}</p>
        <a href={waLink(whatsappNumber, t.whatsapp.reserve(title))} target="_blank" rel="noopener" className="btn btn-primary w-full sm:w-auto">
          <IconWhatsApp />
          {t.book.reserveWhatsApp}
        </a>
      </div>
    );
  }

  const available = edition.in_stock && book.status !== "out_of_stock";
  const label = edition.label_ml || edition.label_en ? editionLabel(locale, edition) : null;
  const single = `${title}${label ? ` (${label})` : ""} x ${qty} = ${formatPrice(edition.price_inr * qty)}`;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-baseline gap-x-5 gap-y-1">
        <p className="agate text-[3rem] leading-none">{formatPrice(edition.price_inr)}</p>
        <p className={available ? "text-accent" : "text-error"}>{available ? t.book.inStock : t.book.outOfStock}</p>
      </div>

      {book.editions.length > 1 && (
        <fieldset>
          <legend className="mb-2">{t.book.edition}</legend>
          <div className="grid gap-2 sm:grid-cols-2">
            {book.editions.map((e) => (
              <label
                key={e.id}
                className={`flex min-h-12 cursor-pointer items-center justify-between gap-3 border px-4 transition-colors has-focus-visible:outline-2 has-focus-visible:outline-offset-2 has-focus-visible:outline-focus ${e.id === editionId ? "border-ink bg-paper-2 shadow-[inset_0_-2px_0_var(--color-ink)]" : "border-field hover:border-ink"}`}
              >
                <span className="flex items-center gap-3">
                  <input
                    type="radio"
                    name="edition"
                    value={e.id}
                    checked={e.id === editionId}
                    onChange={() => setEditionId(e.id)}
                    className="size-4 shrink-0 accent-accent"
                  />
                  <span className="pt-1">{editionLabel(locale, e)}</span>
                </span>
                <span className="agate pt-1">{formatPrice(e.price_inr)}</span>
              </label>
            ))}
          </div>
        </fieldset>
      )}

      <div className="flex flex-wrap gap-3">
        <div className="flex items-center border border-field" role="group" aria-label={t.book.quantity}>
          <button
            type="button"
            className="grid size-12 place-items-center hover:bg-paper-2 disabled:text-muted/50"
            aria-label={t.book.less}
            disabled={qty <= 1}
            onClick={() => setQty((q) => Math.max(1, q - 1))}
          >
            <IconMinus />
          </button>
          <span className="agate w-8 pt-0.5 text-center" aria-live="polite">{qty}</span>
          <button
            type="button"
            className="grid size-12 place-items-center hover:bg-paper-2"
            aria-label={t.book.more}
            onClick={() => setQty((q) => Math.min(99, q + 1))}
          >
            <IconPlus />
          </button>
        </div>
        <button
          type="button"
          disabled={!available}
          className="btn btn-primary min-w-48 flex-1"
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
        <a
          href={waLink(whatsappNumber, t.whatsapp.single(single))}
          target="_blank"
          rel="noopener"
          aria-disabled={!available}
          className={`btn btn-outline flex-1 basis-full ${available ? "" : "pointer-events-none opacity-50"}`}
        >
          <IconWhatsApp />
          {t.book.orderWhatsApp}
        </a>
      </div>
    </div>
  );
}
