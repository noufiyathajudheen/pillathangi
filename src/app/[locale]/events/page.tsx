import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getEventsSplit } from "@/lib/data";
import { EventCard } from "@/components/events/event-card";

export async function generateMetadata({ params }: PageProps<"/[locale]/events">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return { title: t.events.title, description: t.events.intro };
}

export default async function EventsPage({ params }: PageProps<"/[locale]/events">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const { upcoming, past } = await getEventsSplit();

  return (
    <div className="container-page max-w-4xl py-12">
      <h1 className="font-serif text-5xl">{t.events.title}</h1>
      <p className="mt-3 text-muted">{t.events.intro}</p>

      <h2 className="mt-12 mb-2 font-serif text-2xl">{t.events.upcoming}</h2>
      {upcoming.length === 0 ? (
        <p className="border-t border-line py-8 text-muted">{t.events.none}</p>
      ) : (
        upcoming.map((e) => <EventCard key={e.id} event={e} locale={locale} />)
      )}

      {past.length > 0 && (
        <details className="mt-12 border-t border-line pt-4">
          <summary className="cursor-pointer font-serif text-2xl">{t.events.past} ({past.length})</summary>
          <div className="mt-4 opacity-80">
            {past.map((e) => (
              <EventCard key={e.id} event={e} locale={locale} />
            ))}
          </div>
        </details>
      )}
    </div>
  );
}
