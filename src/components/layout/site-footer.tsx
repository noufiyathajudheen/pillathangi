import Image from "next/image";
import Link from "next/link";
import { getDictionary } from "@/i18n/dictionaries";
import { displayPhone, waLink } from "@/lib/whatsapp";
import type { Locale, Settings } from "@/lib/types";

export function SiteFooter({ locale, settings }: { locale: Locale; settings: Settings }) {
  const t = getDictionary(locale);
  const base = `/${locale}`;
  return (
    <footer className="mt-24 border-t border-line bg-panel pb-24 md:pb-0">
      <div className="container-page grid gap-10 py-12 md:grid-cols-[2fr_1fr_1fr]">
        <div className="flex items-start gap-4">
          <Image src="/brand/logo-2.png" alt="Pillathaangi Pothakam" width={88} height={88} className="size-22" />
          <div>
            <p className="font-serif text-2xl">Pillathaangi</p>
            <p lang="ml" className="font-ml-serif text-sm text-muted">പിള്ളതാങ്ങി പൊത്തകം</p>
          </div>
        </div>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Footer">
          <Link href={`${base}/books`} className="hover:underline">{t.nav.books}</Link>
          <Link href={`${base}/collections`} className="hover:underline">{t.nav.collections}</Link>
          <Link href={`${base}/journal`} className="hover:underline">{t.nav.journal}</Link>
          <Link href={`${base}/events`} className="hover:underline">{t.nav.events}</Link>
          <Link href={`${base}/how-to-order`} className="hover:underline">{t.home.howOrdering}</Link>
          <Link href={`${base}/about`} className="hover:underline">{t.nav.about}</Link>
        </nav>
        <div className="text-sm">
          <p className="font-medium">{t.footer.contact}</p>
          <a href={waLink(settings.whatsapp_number, "")} target="_blank" rel="noopener" className="mt-2 inline-block link-underline">
            {t.footer.whatsapp}: {displayPhone(settings.whatsapp_number)}
          </a>
        </div>
      </div>
      <div className="border-t border-line">
        <p className="container-page py-4 text-xs text-muted">© Pillathaangi Pothakam. {t.footer.rights}</p>
      </div>
    </footer>
  );
}
