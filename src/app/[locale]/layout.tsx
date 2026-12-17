import type { Metadata } from "next";
import { notFound } from "next/navigation";
import "../globals.css";
import { fontVariables } from "../fonts";
import { getBooks, getSettings } from "@/lib/data";
import { isLocale, LOCALES } from "@/i18n/dictionaries";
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
  const ml = locale === "ml";
  const title = ml ? "പിള്ളതാങ്ങി പൊത്തകം · സിദ്ധ ഗ്രന്ഥങ്ങൾ" : "Pillathaangi · Siddha, Varma and Kalari books";
  const description = ml
    ? "സിദ്ധവൈദ്യം, വർമ്മ ചികിത്സ, കളരി എന്നിവയിലെ പ്രാചീന ഗ്രന്ഥങ്ങൾ, മലയാളത്തിൽ. വാട്ട്സ്ആപ്പ് വഴി ഓർഡർ ചെയ്യാം."
    : "Classical texts on Siddha medicine, Varma therapy and Kalari, in Malayalam. Order on WhatsApp.";
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: title, template: ml ? "%s · പിള്ളതാങ്ങി" : "%s · Pillathaangi" },
    description,
    alternates: { languages: { ml: "/ml", en: "/en" } },
    openGraph: { siteName: "Pillathaangi", locale: ml ? "ml_IN" : "en_IN", type: "website" },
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
