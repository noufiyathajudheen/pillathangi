import type { Metadata } from "next";
import { Suspense } from "react";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PageSkeleton } from "@/components/page-skeleton";
import { getDictionary, isLocale, LOCALES } from "@/i18n/dictionaries";
import { breadcrumbLd, ldHtml, organizationLd, pageMetadata, snippet } from "@/lib/seo";
import { getEvent, getEvents, getSettings } from "@/lib/data";
import { pick } from "@/lib/format";
import { storageUrl } from "@/lib/supabase/env";
import { waLink } from "@/lib/whatsapp";
import { SITE_URL } from "@/lib/site";
import { EventDate } from "@/components/events/event-card";
import { IconBack, IconCalendar, IconPin, IconWhatsApp } from "@/components/icons";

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
  return pageMetadata({
    locale,
    path: `/events/${slug}`,
    title: pick(locale, event.title_ml, event.title_en),
    description: pick(locale, event.description_ml, event.description_en) || getDictionary(locale).events.intro,
    image: storageUrl(event.poster_path),
  });
}

// The page shell renders at once; the part that reads the URL streams in behind a placeholder.
export default function EventPage({ params }: PageProps<"/[locale]/events/[slug]">) {
  return (
    <Suspense fallback={<PageSkeleton variant="page" />}>
      <EventContent params={params} />
    </Suspense>
  );
}

async function EventContent({ params }: { params: PageProps<"/[locale]/events/[slug]">["params"] }) {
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
    "@type": "Event",
    name: title,
    startDate: event.starts_at,
    endDate: event.ends_at ?? undefined,
    eventStatus: "https://schema.org/EventScheduled",
    eventAttendanceMode: "https://schema.org/OfflineEventAttendanceMode",
    location: event.venue ? { "@type": "Place", name: event.venue, address: event.address ?? event.venue } : undefined,
    image: poster ?? undefined,
    description: snippet(description, 300) || undefined,
    url: `${SITE_URL}/${locale}/events/${event.slug}`,
    organizer: organizationLd,
  };

  return (
    <div className="container-page pt-8">
      <script type="application/ld+json" dangerouslySetInnerHTML={ldHtml(ld, breadcrumbLd(locale, [{ name: t.events.title, path: "/events" }, { name: title, path: `/events/${event.slug}` }]))} />
      <nav aria-label="Breadcrumb" className="mb-8">
        <Link href={`/${locale}/events`} className="inline-flex min-h-11 items-center gap-2.5 decoration-accent underline-offset-[5px] hover:underline"><IconBack /><span className="pt-1">{t.events.back}</span></Link>
      </nav>
      <div className={`grid gap-x-16 gap-y-10 ${poster ? "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]" : "max-w-4xl"}`}>
        {poster && (
          <a href={poster} target="_blank" rel="noopener" className="relative block aspect-[3/4] overflow-hidden bg-paper-2">
            <Image src={poster} alt={title} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-contain" priority />
          </a>
        )}
        <div>
          <h1 className="page-title">{title}</h1>
          <dl className="mt-7 space-y-4 text-lg">
            <div className="flex gap-3">
              <dt className="pt-1 text-accent"><IconCalendar /><span className="sr-only">{t.events.when}</span></dt>
              <dd><EventDate event={event} locale={locale} /></dd>
            </div>
            {event.venue && (
              <div className="flex gap-3">
                <dt className="pt-1 text-accent"><IconPin /><span className="sr-only">{t.events.venue}</span></dt>
                <dd>
                  {event.venue}
                  {event.address && <span className="block text-muted">{event.address}</span>}
                  {event.map_url && (
                    <a href={event.map_url} target="_blank" rel="noopener" className="mt-1 inline-flex min-h-11 items-center link-underline">{t.events.map}</a>
                  )}
                </dd>
              </div>
            )}
          </dl>
          <div className="mt-9 flex flex-wrap gap-3">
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
            <div className="mt-12 max-w-prose space-y-5 text-lg">
              {description.split(/\n{2,}/).map((p, i) => <p key={i}>{p}</p>)}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
