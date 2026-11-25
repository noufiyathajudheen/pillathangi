"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useHydrated } from "@/lib/use-hydrated";
import { getDictionary } from "@/i18n/dictionaries";
import { cartCount, useCart } from "@/stores/cart";
import { IconBag, IconBook, IconHome, IconPen } from "@/components/icons";
import type { Locale } from "@/lib/types";

/** Bottom tab bar on phones: Home, Books, Journal, Cart (proposal slide 11). */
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
        className={`flex flex-1 flex-col items-center gap-0.5 border-t-2 pt-2 pb-1 text-[11px] ${active ? "border-ink text-ink" : "border-transparent text-muted"}`}
      >
        <Icon width={20} height={20} />
        {label}
      </Link>
    );
  };

  return (
    <nav
      aria-label="Tabs"
      className="fixed inset-x-0 bottom-0 z-30 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
    >
      {tab(base, t.nav.home, IconHome, true)}
      {tab(`${base}/books`, t.nav.books, IconBook)}
      {tab(`${base}/journal`, t.nav.journal, IconPen)}
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="relative flex flex-1 flex-col items-center gap-0.5 border-t-2 border-transparent pt-2 pb-1 text-[11px] text-muted"
      >
        <IconBag width={20} height={20} />
        {t.nav.cart}
        {n > 0 && (
          <span className="absolute top-1 left-1/2 ml-2 min-w-4 rounded-full bg-forest px-1 text-center text-[10px] leading-4 text-white">{n}</span>
        )}
      </button>
    </nav>
  );
}
