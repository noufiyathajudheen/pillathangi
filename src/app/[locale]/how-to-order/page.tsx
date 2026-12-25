import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getSettings } from "@/lib/data";
import { displayPhone, waLink } from "@/lib/whatsapp";
import { IconWhatsApp } from "@/components/icons";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/how-to-order">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMetadata({
    locale,
    path: "/how-to-order",
    title: t.howToOrder.title,
    description: `${t.home.steps.map((s) => s.title).join(". ")}. ${t.book.postage(null)}`,
  });
}

export default async function HowToOrderPage({ params }: PageProps<"/[locale]/how-to-order">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const settings = await getSettings();

  return (
    <>
    <PageHead title={t.howToOrder.title} />
    <div className="container-page grid gap-x-[var(--gap-columns)] gap-y-16 pt-14 lg:grid-cols-12 lg:pt-16">
      <div className="lg:col-span-7">
      <ol className="divide-y divide-rule border-y border-rule">
        {t.home.steps.map((s, i) => (
          <li key={i} className="grid grid-cols-[3.5rem_1fr] py-8 sm:grid-cols-[5rem_1fr]">
            <span className="font-display text-[3rem] leading-none font-bold text-accent">{i + 1}</span>
            <div>
              <h2 className="text-[1.5rem] leading-snug">{s.title}</h2>
              <p className="mt-2 max-w-prose text-ink-2">{s.body}</p>
            </div>
          </li>
        ))}
      </ol>
      <Link href={`/${locale}/books`} className="btn btn-ink mt-10">{t.home.browse}</Link>
      </div>
      <div className="bg-paper-2 p-8 sm:p-10 lg:col-span-5 lg:self-start">
      <h2 className="text-[1.5rem]">{t.howToOrder.payment}</h2>
      <p className="mt-2 text-ink-2">{t.howToOrder.paymentBody(settings.upi_id)}</p>
      <h2 className="mt-9 text-[1.5rem]">{t.howToOrder.postage}</h2>
      <p className="mt-2 text-ink-2">{t.book.postage(settings.free_postage_over)}</p>
      <div className="mt-10 flex flex-wrap gap-3">
        <a href={waLink(settings.whatsapp_number, "")} target="_blank" rel="noopener" className="btn btn-primary">
          <IconWhatsApp />
          <span className="agate pt-0.5">{displayPhone(settings.whatsapp_number)}</span>
        </a>
      </div>
      </div>
    </div>
    </>
  );
}
