import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVariables } from "../fonts";
import { getBooks, getSettings } from "@/lib/data";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { MobileTabBar } from "@/components/layout/mobile-tab-bar";
import { CartDrawer } from "@/components/cart/cart-drawer";
import { SITE_URL } from "@/lib/site";

export async function generateStaticParams() {
  return LOCALES.map((locale) => ({ locale }));
}

export async function generateMetadata({ params }: LayoutProps<"/[locale]">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { seo } = getDictionary(locale);
  // Only what is safe to inherit: canonical and language links belong to each page (see lib/seo.ts).
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: seo.home, template: locale === "ml" ? "%s · പിള്ളതാങ്ങി" : "%s · Pillathaangi" },
    description: seo.homeDescription,
  };
}

export default async function LocaleLayout({ children, params }: LayoutProps<"/[locale]">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();

  const [settings, books] = await Promise.all([getSettings(), getBooks()]);
  const prices = Object.fromEntries(books.flatMap((b) => b.editions.map((e) => [e.id, e.price_inr])));

  return (
    <html lang={locale} className={`${fontVariables} overflow-x-clip`} suppressHydrationWarning>
      <body className="flex min-h-dvh flex-col overflow-x-clip antialiased">
        <SiteHeader locale={locale} settings={settings} />
        <main className="flex-1">{children}</main>
        <SiteFooter locale={locale} settings={settings} />
        <MobileTabBar locale={locale} />
        <CartDrawer
          locale={locale}
          whatsappNumber={settings.whatsapp_number}
          freePostageOver={settings.free_postage_over}
          prices={prices}
        />
      </body>
    </html>
  );
}
