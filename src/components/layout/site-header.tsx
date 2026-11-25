import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/i18n/dictionaries";
import { pick } from "@/lib/format";
import type { Locale, Settings } from "@/lib/types";
import { CartButton } from "@/components/cart/cart-button";
import { IconSearch } from "@/components/icons";
import { LanguageSwitch } from "./language-switch";
import { NavLink } from "./nav-link";

export function SiteHeader({ locale, settings }: { locale: Locale; settings: Settings }) {
  const t = getDictionary(locale);
  const announcement = pick(locale, settings.announcement_ml, settings.announcement_en);
  const base = `/${locale}`;

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="border-b border-line">
        <div className="container-page flex min-h-8 items-center justify-between gap-4 py-1">
          <p className="truncate text-xs text-muted">{announcement}</p>
          <LanguageSwitch locale={locale} />
        </div>
      </div>
      <div className="container-page flex h-14 items-center gap-6 md:h-16">
        <Link href={base} className="flex shrink-0 items-center gap-2" aria-label={t.brand}>
          <Image src="/brand/mark.png" alt="" width={32} height={32} className="size-8" priority />
          <span className="font-serif text-xl tracking-wide text-ink md:text-2xl">Pillathaangi</span>
        </Link>
        <nav className="hidden items-center gap-6 md:flex" aria-label="Main">
          <NavLink href={`${base}/books`}>{t.nav.books}</NavLink>
          <NavLink href={`${base}/collections`}>{t.nav.collections}</NavLink>
          <NavLink href={`${base}/journal`}>{t.nav.journal}</NavLink>
          <NavLink href={`${base}/events`}>{t.nav.events}</NavLink>
          <NavLink href={`${base}/about`}>{t.nav.about}</NavLink>
        </nav>
        <div className="ml-auto flex items-center gap-5">
          <form action={`${base}/books`} role="search" className="hidden items-center gap-2 border-b border-line xl:flex">
            <IconSearch width={16} height={16} className="text-muted" />
            <input
              name="q"
              type="search"
              placeholder={t.search.placeholder}
              aria-label={t.search.label}
              className="w-48 bg-transparent py-1.5 text-sm outline-none placeholder:text-muted"
            />
          </form>
          <Link href={`${base}/books`} className="xl:hidden" aria-label={t.search.label}>
            <IconSearch />
          </Link>
          <div className="hidden md:block">
            <CartButton label={t.nav.cart} />
          </div>
        </div>
      </div>
      <nav className="container-page flex gap-5 overflow-x-auto pb-2 text-sm md:hidden" aria-label="Sections">
        <NavLink href={`${base}/collections`}>{t.nav.collections}</NavLink>
        <NavLink href={`${base}/events`}>{t.nav.events}</NavLink>
        <NavLink href={`${base}/about`}>{t.nav.about}</NavLink>
      </nav>
    </header>
  );
}
