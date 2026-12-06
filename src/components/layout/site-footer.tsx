import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/i18n/dictionaries";
import { displayPhone, waLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/icons";
import type { Locale, Settings } from "@/lib/types";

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
    <footer className="showroom on-cloth mt-32 pb-[calc(4.5rem+env(safe-area-inset-bottom))] lg:pb-0">
      <div className="container-page grid gap-12 pt-16 pb-14 lg:grid-cols-[auto_1fr] lg:items-center lg:gap-20 lg:pt-20 lg:pb-16">
        <span className="grid size-44 place-items-center rounded-full bg-white sm:size-52 lg:size-64">
          <Image
            src={locale === "ml" ? "/brand/logo-1.png" : "/brand/logo-3.png"}
            alt="Pillathaangi Pothakam"
            width={240}
            height={240}
            className="size-36 sm:size-44 lg:size-56"
          />
        </span>
        <div className="grid gap-x-16 gap-y-10 sm:grid-cols-[1fr_auto]">
          <nav className="grid content-start gap-x-12 sm:grid-cols-2" aria-label="Footer">
            {links.map((l) => (
              <Link
                key={l.href}
                href={l.href}
                className="inline-flex min-h-11 items-center pt-1 text-mist decoration-gold-light underline-offset-[5px] hover:text-white hover:underline"
              >
                {l.label}
              </Link>
            ))}
          </nav>
          <div>
            <p className="pt-2.5 text-mist">{t.footer.contact}</p>
            <a
              href={waLink(settings.whatsapp_number, "")}
              target="_blank"
              rel="noopener"
              className="mt-1 inline-flex min-h-11 items-center gap-3 text-xl text-gold-light tabular-nums decoration-gold-light underline-offset-[6px] hover:underline"
            >
              <IconWhatsApp width={22} height={22} />
              <span className="sr-only">{t.footer.whatsapp}: </span>
              <span className="pt-1">{displayPhone(settings.whatsapp_number)}</span>
            </a>
          </div>
        </div>
      </div>
      <div className="container-page">
        <span className="kasavu" aria-hidden />
        <p className="pt-6 pb-8 text-sm text-mist">
          © {locale === "ml" ? t.brandTagline : "Pillathaangi Pothakam"}. {t.footer.rights}
        </p>
      </div>
    </footer>
  );
}
