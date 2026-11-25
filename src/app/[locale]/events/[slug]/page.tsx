import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { getEvent, getEvents, getSettings } from "@/lib/data";
import { pick } from "@/lib/format";
import { storageUrl } from "@/lib/supabase/env";
import { waLink } from "@/lib/whatsapp";
import { SITE_URL } from "@/lib/site";
import { EventDate } from "@/components/events/event-card";
import { IconCalendar, IconPin, IconWhatsApp } from "@/components/icons";

export async function generateStaticParams() {
  const events = await getEvents();
  // Cache Components needs at least one param set; a placeholder 404s cleanly.
  const slugs = events.length ? events.map((e) => e.slug) : ["_"];
  return LOCALES.flatMap((locale) => slugs.map((slug) => ({ locale, slug })));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/events/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const event = await getEvent(slug);
  if (!event || !isLocale(locale)) return {};
  const poster = storageUrl(event.poster_path);
  return {
    title: pick(locale, event.title_ml, event.title_en),
    description: pick(locale, event.description_ml, event.description_en).slice(0, 160),
    openGraph: { images: poster ? [poster] : undefined },
  };
}

export default async function EventPage({ params }: PageProps<"/[locale]/events/[slug]">) {
  const { locale, slug } = await params;
  if (!isLocale(locale)) notFound();
  const event = await getEvent(slug);
  if (!event) notFound();
  const t = getDictionary(locale);
  const settings = await getSettings();
  const title = pick(locale, event.title_ml, event.title_en);
  const description = pick(locale, event.description_ml, event.description_en);
  const poster = storageUrl(event.poster_path);

  const ld = {
    "@context": "https://schema.org",
    "@type": "Event",
    name: event.title_en ?? event.title_ml,
    startDate: event.starts_at,
    endDate: event.ends_at ?? undefined,
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: event.venue ? { "@type": "Place", name: event.venue, address: event.address ?? event.venue } : undefined,
    image: poster ?? undefined,
    description: description.slice(0, 300),
    url: `${SITE_URL}/${locale}/events/${event.slug}`,
    organizer: { "@type": "Organization", name: "Pillathaangi Pothakam", url: SITE_URL },
  };

  return (
    <div className="container-page py-12">
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld).replace(/</g, "\\u003c") }} />
      <nav aria-label="Breadcrumb" className="mb-6 text-xs text-muted">
        <Link href={`/${locale}/events`} className="hover:text-ink">← {t.events.back}</Link>
      </nav>
      <div className="grid gap-10 md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]">
        {poster ? (
          <a href={poster} target="_blank" rel="noopener" className="relative block aspect-[3/4] overflow-hidden bg-panel">
            <Image src={poster} alt={title} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-contain" priority />
          </a>
        ) : (
          <div className="grid aspect-[3/4] place-items-center bg-panel text-sage">
            <IconCalendar width={48} height={48} />
          </div>
        )}
        <div>
          <h1 className="font-serif text-4xl leading-tight md:text-5xl">{title}</h1>
          <dl className="mt-6 space-y-3 border-y border-line py-5 text-sm">
            <div className="flex gap-3">
              <dt className="text-muted"><IconCalendar width={16} height={16} /><span className="sr-only">{t.events.when}</span></dt>
              <dd><EventDate event={event} locale={locale} /></dd>
            </div>
            {event.venue && (
              <div className="flex gap-3">
                <dt className="text-muted"><IconPin width={16} height={16} /><span className="sr-only">{t.events.venue}</span></dt>
                <dd>
                  {event.venue}
                  {event.address && <span className="block text-muted">{event.address}</span>}
                  {event.map_url && (
                    <a href={event.map_url} target="_blank" rel="noopener" className="mt-1 inline-block link-underline">{t.events.map}</a>
                  )}
                </dd>
              </div>
            )}
          </dl>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href={waLink(event.contact_phone || settings.whatsapp_number, t.whatsapp.event(title))}
              target="_blank"
              rel="noopener"
              className="btn btn-primary"
            >
              <IconWhatsApp />
              {t.events.register}
            </a>
            {event.registration_url && (
              <a href={event.registration_url} target="_blank" rel="noopener" className="btn btn-outline">{t.events.registerLink}</a>
            )}
          </div>
          {description && (
            <div className="mt-8 max-w-prose space-y-4 leading-relaxed">
              {description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
