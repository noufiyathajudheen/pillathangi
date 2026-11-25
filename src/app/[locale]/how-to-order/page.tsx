import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/data";
import { displayPhone, waLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/icons";

export async function generateMetadata({ params }: PageProps<"/[locale]/how-to-order">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).howToOrder.title };
}

export default async function HowToOrderPage({ params }: PageProps<"/[locale]/how-to-order">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const settings = await getSettings();

  return (
    <div className="container-page max-w-3xl py-12">
      <h1 className="font-serif text-5xl">{t.howToOrder.title}</h1>
      <ol className="mt-10 space-y-6">
        {t.home.steps.map((s, i) => (
          <li key={i} className="flex gap-5 border-t border-line pt-5">
            <span className="font-serif text-4xl leading-none text-sage">{i + 1}</span>
            <div>
              <p className="text-lg font-medium">{s.title}</p>
              <p className="mt-1 text-muted">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <h2 className="mt-12 font-serif text-2xl">{t.howToOrder.payment}</h2>
      <p className="mt-2 text-muted">{t.howToOrder.paymentBody(settings.upi_id)}</p>
      <h2 className="mt-8 font-serif text-2xl">{t.howToOrder.postage}</h2>
      <p className="mt-2 text-muted">{t.book.postage(settings.free_postage_over)}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <Link href={`/${locale}/books`} className="btn btn-primary">{t.home.browse}</Link>
        <a href={waLink(settings.whatsapp_number, "")} target="_blank" rel="noopener" className="btn btn-outline">
          <IconWhatsApp className="text-whatsapp" />
          {displayPhone(settings.whatsapp_number)}
        </a>
      </div>
    </div>
  );
}
