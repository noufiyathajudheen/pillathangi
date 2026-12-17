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
    <div className={`fixed inset-0 z-[400] overflow-hidden ${open ? "" : "pointer-events-none"}`} inert={!open}>
      <div
        className={`absolute inset-0 bg-ink/50 transition-opacity duration-300 ${open ? "opacity-100" : "opacity-0"}`}
        onClick={() => setOpen(false)}
      />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-label={t.cart.title}
        tabIndex={-1}
        className={`absolute inset-y-0 right-0 flex w-full max-w-md flex-col bg-paper outline-none border-l border-rule-2 transition-[translate] duration-[420ms] ease-out motion-reduce:transition-none ${open ? "translate-x-0" : "translate-x-full"}`}
      >
        <div className="flex items-center justify-between px-6 pt-5 pb-3">
          <h2 className="text-[2rem]">{t.cart.title}</h2>
          <button type="button" onClick={() => setOpen(false)} aria-label={t.cart.close} className="-mr-2 grid size-11 place-items-center transition-colors hover:text-accent">
            <IconClose />
          </button>
        </div>

        <span className="rule-double mx-6 shrink-0" aria-hidden />
        <div className="flex-1 overflow-y-auto px-6">
          {repriced && <p className="mt-4 bg-accent-tint px-4 pt-3 pb-2">{t.cart.priceChanged}</p>}
          {items.length === 0 ? (
            <div className="py-10">
              <p className="text-xl">{t.cart.empty}</p>
              <Link href={`/${locale}/books`} onClick={() => setOpen(false)} className="btn btn-outline mt-6">{t.home.browse}</Link>
            </div>
          ) : (
            <ul className="divide-y divide-rule">
              {items.map((i) => (
                <li key={i.editionId} className="flex gap-4 py-5">
                  <div className="min-w-0 flex-1">
                    <Link
                      href={`/${locale}/books/${i.bookSlug}`}
                      onClick={() => setOpen(false)}
                      className="font-display text-xl leading-snug font-bold decoration-accent underline-offset-[0.18em] hover:underline"
                    >
                      {pick(locale, i.title_ml, i.title_en)}
                    </Link>
                    {(i.label_ml || i.label_en) && <p className="text-sm text-muted">{pick(locale, i.label_ml, i.label_en)}</p>}
                    <div className="mt-3 flex items-center gap-5">
                      <div className="flex items-center border border-field">
                        <button type="button" className="grid size-11 place-items-center hover:bg-paper-2" aria-label={t.book.less} onClick={() => setQty(i.editionId, i.qty - 1)}>
                          <IconMinus />
                        </button>
                        <span className="agate w-7 pt-0.5 text-center" aria-live="polite">{i.qty}</span>
                        <button type="button" className="grid size-11 place-items-center hover:bg-paper-2" aria-label={t.book.more} onClick={() => setQty(i.editionId, i.qty + 1)}>
                          <IconPlus />
                        </button>
                      </div>
                      <button type="button" onClick={() => remove(i.editionId)} className="min-h-11 text-sm link-underline">
                        {t.cart.remove}
                      </button>
                    </div>
                  </div>
                  <p className="agate text-lg">{formatPrice(i.price * i.qty)}</p>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="border-t border-rule-2 bg-paper-2 px-6 pt-5 pb-6">
            <div className="flex items-center justify-between">
              <span className="text-lg">{t.cart.total}</span>
              <span className="agate text-[2rem]">{formatPrice(total)}</span>
            </div>
            {freePostageOver ? <p className="text-sm text-muted">{t.cart.freePostage(freePostageOver)}</p> : null}
            <a
              href={waLink(whatsappNumber, message)}
              target="_blank"
              rel="noopener"
              className="btn btn-primary mt-4 w-full"
            >
              <IconWhatsApp />
              {t.cart.send}
            </a>
            <p className="mt-4 text-sm text-muted">
              {t.cart.fallback(displayPhone(whatsappNumber))}{" "}
              <button type="button" onClick={() => copy("number")} className="link-underline px-1 py-2">
                {copied === "number" ? t.cart.copied : t.cart.copy}
              </button>
            </p>
            <button type="button" onClick={() => copy("message")} className="mt-1 min-h-11 text-sm link-underline">
              {copied === "message" ? t.cart.copied : t.cart.copyMessage}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
