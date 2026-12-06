import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getSettings } from "@/lib/data";
import { displayPhone, waLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/icons";
import { PageHead } from "@/components/page-head";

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
    <>
    <PageHead title={t.howToOrder.title} />
    <div className="container-page grid gap-x-24 gap-y-16 pt-16 lg:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
      <div>
      <ol className="space-y-10">
        {t.home.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[3.5rem_1fr] sm:grid-cols-[5rem_1fr]">
            <span className="font-display text-5xl leading-none font-light text-gold-text tabular-nums">{i + 1}</span>
            <div>
              <p className="font-display text-2xl leading-snug">{s.title}</p>
              <p className="mt-1.5 max-w-prose">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={`/${locale}/books`} className="btn btn-primary mt-12">{t.home.browse}</Link>
      </div>
      <div className="on-cloth border border-line p-8 sm:p-10 lg:self-start">
      <h2 className="font-display text-2xl">{t.howToOrder.payment}</h2>
      <p className="mt-2 text-muted">{t.howToOrder.paymentBody(settings.upi_id)}</p>
      <h2 className="mt-9 font-display text-2xl">{t.howToOrder.postage}</h2>
      <p className="mt-2 text-muted">{t.book.postage(settings.free_postage_over)}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <a href={waLink(settings.whatsapp_number, "")} target="_blank" rel="noopener" className="btn btn-primary tabular-nums">
          <IconWhatsApp />
          {displayPhone(settings.whatsapp_number)}
        </a>
      </div>
      </div>
    </div>
    </>
  );
}
