import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/i18n/dictionaries";
import { displayPhone, waLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/icons";
import type { Locale, Settings } from "@/lib/types";

/** The colophon: the press, how to reach it, its pages, the rights line. */
export function SiteFooter({ locale, settings }: { locale: Locale; settings: Settings }) {
  const t = getDictionary(locale);
  const base = `/${locale}`;
  const links = [
    { href: `${base}/books`, label: t.nav.books },
    { href: `${base}/collections`, label: t.nav.collections },
    { href: `${base}/journal`, label: t.nav.journal },
    { href: `${base}/events`, label: t.nav.events },
    { href: `${base}/how-to-order`, label: t.home.howOrdering },
    { href: `${base}/about`, label: t.nav.about },
  ];
  return (
    <footer className="mt-[var(--section-gap)] bg-paper-2 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <span className="rule-double" aria-hidden />
      <div className="container-page grid gap-x-8 gap-y-12 pt-16 pb-14 md:grid-cols-12 lg:pt-20">
        <div className="md:col-span-4">
          <Image
            src={locale === "ml" ? "/brand/logo-1.png" : "/brand/logo-3.png"}
            alt="Pillathaangi Pothakam"
            width={160}
            height={160}
            className="size-32 lg:size-40"
          />
        </div>
        <div className="md:col-span-4">
          <p className="pt-1 text-sm text-muted">{t.footer.contact}</p>
          <a
            href={waLink(settings.whatsapp_number, "")}
            target="_blank"
            rel="noopener"
            className="mt-1 inline-flex min-h-11 items-center gap-3 font-display text-2xl font-bold text-ink transition-colors hover:text-accent"
          >
            <IconWhatsApp width={22} height={22} className="text-accent" />
            <span className="sr-only">{t.footer.whatsapp}: </span>
            <span className="agate pt-1 font-medium">{displayPhone(settings.whatsapp_number)}</span>
          </a>
          {settings.free_postage_over ? (
            <p className="mt-4 max-w-xs text-muted">{t.book.postage(settings.free_postage_over)}</p>
          ) : null}
        </div>
        <nav className="grid content-start gap-x-8 sm:grid-cols-2 md:col-span-4" aria-label="Footer">
          {links.map((l) => (
            <Link
              key={l.href}
              href={l.href}
              className="inline-flex min-h-11 items-center pt-1 whitespace-nowrap text-ink decoration-accent underline-offset-[0.2em] hover:underline"
            >
              {l.label}
            </Link>
          ))}
        </nav>
      </div>
      <div className="container-page">
        <span className="rule-hair bg-rule" aria-hidden />
        <p className="pt-5 pb-8 text-sm text-muted">
          © {locale === "ml" ? t.brandTagline : "Pillathaangi Pothakam"}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
