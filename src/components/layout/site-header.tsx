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
  const links = [
    { href: `${base}/books`, label: t.nav.books },
    { href: `${base}/collections`, label: t.nav.collections },
    { href: `${base}/journal`, label: t.nav.journal },
    { href: `${base}/events`, label: t.nav.events },
    { href: `${base}/about`, label: t.nav.about },
  ];

  return (
    <>
      {announcement && <p className="bg-forest-night px-5 pt-2 pb-1 text-center text-sm text-mist">{announcement}</p>}
      <header className="showroom on-cloth z-30 lg:sticky lg:top-0">
        <div className="container-page flex h-16 items-center gap-x-3 sm:gap-x-5 lg:h-[5.25rem] xl:gap-x-8">
          <Link href={base} className="flex min-h-11 shrink-0 items-center gap-2 sm:gap-3" aria-label={t.brand}>
            <span className="grid size-11 place-items-center rounded-full bg-white lg:size-[3.125rem]">
              <Image src="/brand/mark.png" alt="" width={46} height={46} className="size-9 lg:size-10" priority />
            </span>
            <span lang={locale} className="pt-1 font-display text-xl lg:text-[1.625rem]">
              {locale === "ml" ? "പിള്ളതാങ്ങി" : t.brand}
            </span>
          </Link>
          <nav className="hidden items-center gap-x-4 lg:flex xl:gap-x-9" aria-label="Main">
            {links.map((l) => (
              <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
            ))}
          </nav>
          <div className="ml-auto flex items-center gap-x-1 text-gold-light sm:gap-x-3 xl:gap-x-5">
            <Link href={`${base}/books`} className="grid size-11 place-items-center text-gold-light hover:text-white" aria-label={t.search.label}>
              <IconSearch />
            </Link>
            <LanguageSwitch locale={locale} />
            <div className="hidden lg:block">
              <CartButton label={t.nav.cart} />
            </div>
          </div>
        </div>
        <nav className="container-page flex gap-7 overflow-x-auto [scrollbar-width:none] lg:hidden" aria-label="Sections">
          {links
            .filter((l) => !/\/(books|journal)$/.test(l.href))
            .map((l) => (
              <NavLink key={l.href} href={l.href}>{l.label}</NavLink>
            ))}
        </nav>
        <div className="container-page">
          <span className="kasavu weave-in" aria-hidden />
        </div>
      </header>
    </>
  );
}
