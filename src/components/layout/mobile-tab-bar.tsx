"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/lib/use-hydrated";
import { getDictionary } from "@/i18n/dictionaries";
import { cartCount, useCart } from "@/stores/cart";
import { IconBag, IconBook, IconHome, IconPen } from "@/components/icons";
import type { Locale } from "@/lib/types";

const item = "relative flex min-h-14 flex-1 flex-col items-center gap-1 border-t-2 pt-2 pb-1 text-[13px] leading-snug transition-colors";

/** Bottom tab bar on phones and small tablets: Home, Books, Journal, Cart. */
export function MobileTabBar({ locale }: { locale: Locale }) {
  const t = getDictionary(locale);
  const pathname = usePathname() ?? "";
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const mounted = useHydrated();
  const n = mounted ? cartCount(items) : 0;
  const base = `/${locale}`;

  const tab = (href: string, label: string, Icon: typeof IconHome, exact = false) => {
    const active = exact ? pathname === href : pathname.startsWith(href);
    return (
      <Link
        href={href}
        aria-current={active ? "page" : undefined}
        className={`${item} ${active ? "border-ink text-ink" : "border-rule text-muted hover:text-ink"}`}
      >
        <Icon width={22} height={22} />
        {label}
      </Link>
    );
  };

  return (
    <nav aria-label="Tabs" className="fixed inset-x-0 bottom-0 z-[200] flex bg-paper pb-[env(safe-area-inset-bottom)] lg:hidden">
      {tab(base, t.nav.home, IconHome, true)}
      {tab(`${base}/books`, t.nav.books, IconBook)}
      {tab(`${base}/journal`, t.nav.journal, IconPen)}
      <button type="button" onClick={() => setOpen(true)} className={`${item} border-rule text-muted hover:text-ink`}>
        <IconBag width={22} height={22} />
        {t.nav.cart}
        {n > 0 && (
          <span className="agate absolute top-0.5 left-1/2 ml-2 min-w-5 bg-accent px-1 pt-0.5 text-center text-xs leading-[1.125rem] text-accent-ink">
            {n}
          </span>
        )}
      </button>
    </nav>
  );
}
