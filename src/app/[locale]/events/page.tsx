import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getEventsSplit } from "@/lib/data";
import { IconChevron } from "@/components/icons";
import { EventCard } from "@/components/events/event-card";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/events">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMetadata({ locale, path: "/events", title: t.events.title, description: t.events.intro });
}

export default async function EventsPage({ params }: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { upcoming, past } = await getEventsSplit();

  return (
    <>
    <PageHead title={t.events.title} intro={t.events.intro} />
    <div className="container-page">
      <h2 className="section-title mt-16">{t.events.upcoming}</h2>
      {upcoming.length === 0 ? (
        <p className="mt-4 max-w-prose bg-paper-2 px-6 pt-6 pb-5 text-lg">{t.events.none}</p>
      ) : (
        upcoming.map((e) => <EventCard key={e.id} event={e} locale={locale} />)
      )}

      {past.length > 0 && (
        <details className="mt-20">
          <summary className="section-title flex items-center gap-4"><IconChevron className="size-6 text-accent" />{t.events.past} ({past.length})</summary>
          <div className="mt-4">
            {past.map((e) => (
              <EventCard key={e.id} event={e} locale={locale} />
            ))}
          </div>
        </details>
      )}
    </div>
    </>
  );
}
