"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { getDictionary } from "@/i18n/dictionaries";
import { useHydrated } from "@/lib/use-hydrated";
import { formatPrice, pick } from "@/lib/format";
import { displayPhone, orderMessage, waLink } from "@/lib/whatsapp";
import { cartTotal, useCart } from "@/stores/cart";
import { IconClose, IconMinus, IconPlus, IconWhatsApp } from "@/components/icons";
import type { Locale } from "@/lib/types";

export function CartDrawer({
  locale,
  whatsappNumber,
  freePostageOver,
  prices,
}: {
  locale: Locale;
  whatsappNumber: string;
  freePostageOver: number | null;
  /** Current price per edition id, used to refresh prices saved in an old cart. */
  prices: Record<string, number>;
}) {
  const t = getDictionary(locale);
  const { items, open, repriced, setOpen, setQty, remove, reprice } = useCart();
  const mounted = useHydrated();
  const [copied, setCopied] = useState<"number" | "message" | null>(null);
  const panel = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    reprice(prices);
    const prev = document.activeElement as HTMLElement | null;
    panel.current?.focus();
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus?.();
    };
  }, [open, prices, reprice, setOpen]);

  if (!mounted) return null;

  const lines = items.map((i) => ({
    title: pick(locale, i.title_ml, i.title_en),
    edition: i.label_ml || i.label_en ? pick(locale, i.label_ml, i.label_en) : null,
    price: i.price,
    qty: i.qty,
  }));
  const message = orderMessage(t, lines);
  const total = cartTotal(items);

  const copy = async (what: "number" | "message") => {
    try {
      await navigator.clipboard.writeText(what === "number" ? displayPhone(whatsappNumber) : message);
      setCopied(what);
      setTimeout(() => setCopied(null), 2000);
    } catch {
      /* clipboard blocked: the number is visible to copy by hand */
    }
  };

  return (
    <div className={`fixed inset-0 z-50 ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-ink/40 transition-opacity ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={t.cart.title}
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-white shadow-xl outline-none transition-transform duration-200 ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <h2 className="font-serif text-2xl">{t.cart.title}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.cart.close} className="p-1 hover:text-forest">
            <IconClose />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-5">
          {repriced && <p className="mt-4 bg-cream px-3 py-2 text-sm">{t.cart.priceChanged}</p>}
          {items.length === 0 ? (
            <p className="py-10 text-center text-muted">{t.cart.empty}</p>
          ) : (
            <ul className="divide-y divide-line">
              {items.map((i) => (
                <li key={i.editionId} className="flex gap-3 py-4">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/${locale}/books/${i.bookSlug}`}
                      onClick={() => setOpen(false)}
                      className="font-ml-serif leading-snug hover:underline"
                    >
                      {pick(locale, i.title_ml, i.title_en)}
                    </Link>
                    {(i.label_ml || i.label_en) && <p className="text-xs text-muted">{pick(locale, i.label_ml, i.label_en)}</p>}
                    <div className="mt-2 flex items-center gap-4">
                      <div className="flex items-center border border-line">
                        <button type="button" className="grid size-8 place-items-center" aria-label="−" onClick={() => setQty(i.editionId, i.qty - 1)}>
                          <IconMinus />
                        </button>
                        <span className="w-7 text-center text-sm tabular-nums" aria-live="polite">{i.qty}</span>
                        <button type="button" className="grid size-8 place-items-center" aria-label="+" onClick={() => setQty(i.editionId, i.qty + 1)}>
                          <IconPlus />
                        </button>
                      </div>
                      <button type="button" onClick={() => remove(i.editionId)} className="text-xs text-muted link-underline">
                        {t.cart.remove}
                      </button>
                    </div>
                  </div>
                  <p className="text-sm font-medium tabular-nums">{formatPrice(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-line bg-panel px-5 py-4">
            <div className="flex items-baseline justify-between">
              <span className="text-sm">{t.cart.total}</span>
              <span className="font-serif text-2xl tabular-nums">{formatPrice(total)}</span>
            </div>
            {freePostageOver ? <p className="mt-1 text-xs text-muted">{t.cart.freePostage(freePostageOver)}</p> : null}
            <a
              href={waLink(whatsappNumber, message)}
              target="_blank"
              rel="noopener"
              className="btn btn-primary mt-4 w-full"
            >
              <IconWhatsApp />
              {t.cart.send}
            </a>
            <p className="mt-3 text-xs leading-relaxed text-muted">
              {t.cart.fallback(displayPhone(whatsappNumber))}{" "}
              <button type="button" onClick={() => copy("number")} className="link-underline text-ink">
                {copied === "number" ? t.cart.copied : t.cart.copy}
              </button>
            </p>
            <button type="button" onClick={() => copy("message")} className="mt-1 text-xs text-ink link-underline">
              {copied === "message" ? t.cart.copied : t.cart.copyMessage}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
