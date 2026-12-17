import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/i18n/dictionaries";
import { pick } from "@/lib/format";
import type { Locale, Settings } from "@/lib/types";
import { CartButton } from "@/components/cart/cart-button";
import { IconSearch } from "@/components/icons";
import { LanguageSwitch } from "./language-switch";
import { NavLink } from "./nav-link";
import { HeaderSearch } from "./header-search";

export function SiteHeader({ locale, settings }: { locale: Locale; settings: Settings }) {
  const t = getDictionary(locale);
  const announcement = pick(locale, settings.announcement_ml, settings.announcement_en);
  const base = `/${locale}`;
  const links = [
    { href: `${base}/books`, label: t.nav.books },
    { href: `${base}/collections`, label: t.nav.collections },
    { href: `${base}/journal`, label: t.nav.journal },
    { href: `${base}/events`, label: t.nav.events },
    { href: `${base}/about`, label: t.nav.about },
  ];

  return (
    <>
      {announcement && (
        <p className="bg-ink px-5 pt-2 pb-1.5 text-center text-sm text-paper">{announcement}</p>
      )}
      <header className="z-[300] bg-paper lg:sticky lg:top-0">
        <div className="container-page flex h-16 items-center gap-x-4 lg:h-[4.75rem] xl:gap-x-8">
          <Link href={base} className="flex min-h-11 shrink-0 items-center gap-2.5" aria-label={t.brand}>
            <Image src="/brand/mark.png" alt="" width={44} height={44} className="size-10 lg:size-11" priority />
            <span lang={locale} className="pt-1 font-display text-[1.375rem] leading-none font-bold lg:text-[1.5rem]">
              {locale === "ml" ? "പിള്ളതാങ്ങി" : t.brand}
            </span>
          </Link>
          <nav className="hidden items-center gap-x-5 lg:flex xl:gap-x-7" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex shrink-0 items-center gap-x-2 sm:gap-x-4 xl:gap-x-5">
            <HeaderSearch action={`${base}/books`} label={t.search.label} placeholder={t.search.placeholder} />
            <Link href={`${base}/books`} className="grid size-11 place-items-center text-ink hover:text-accent min-[90rem]:hidden" aria-label={t.search.label}>
              <IconSearch />
            </Link>
            <LanguageSwitch locale={locale} />
            <div className="hidden lg:block">
              <CartButton label={t.nav.cart} />
            </div>
          </div>
        </div>
        <nav className="container-page flex gap-6 overflow-x-auto [scrollbar-width:none] lg:hidden" aria-label="Sections">
          {links
            .filter((l) => !/\/(books|journal)$/.test(l.href))
            .map((l) => (
              <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
            ))}
        </nav>
        <div className="container-page">
          <span className="rule-double" aria-hidden />
        </div>
      </header>
    </>
  );
}
