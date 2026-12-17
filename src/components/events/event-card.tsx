import Image from "next/image";
import Link from "next/link";
import { formatDate, pick } from "@/lib/format";
import { storageUrl } from "@/lib/supabase/env";
import { IconCalendar, IconPin } from "@/components/icons";
import type { Locale, SiteEvent } from "@/lib/types";

export function EventDate({ event, locale }: { event: SiteEvent; locale: Locale }) {
  const start = formatDate(event.starts_at, locale);
  const end = event.ends_at ? formatDate(event.ends_at, locale) : null;
  return <>{end && end !== start ? `${start} – ${end}` : start}</>;
}

/** One event as a ruled row: poster, title, date and place. */
export function EventCard({ event, locale }: { event: SiteEvent; locale: Locale }) {
  const poster = storageUrl(event.poster_path);
  return (
    <Link href={`/${locale}/events/${event.slug}`} className="group block border-b border-rule">
      <div className={`grid items-center gap-5 py-7 ${poster ? "grid-cols-[96px_1fr] sm:grid-cols-[140px_1fr] sm:gap-9" : ""}`}>
        {poster && (
          <div className="relative aspect-[3/4] overflow-hidden border border-rule bg-paper-2">
            <Image src={poster} alt="" fill sizes="140px" className="object-cover" />
          </div>
        )}
        <div>
          <h3 className="text-[clamp(1.375rem,1vw+1rem,1.875rem)] leading-snug decoration-accent decoration-1 underline-offset-[0.18em] group-hover:underline">
            {pick(locale, event.title_ml, event.title_en)}
          </h3>
          <p className="mt-3 flex items-center gap-2.5 text-ink-2">
            <IconCalendar width={18} height={18} className="shrink-0 text-accent" />
            <span className="pt-1"><EventDate event={event} locale={locale} /></span>
          </p>
          {event.venue && (
            <p className="mt-1 flex items-center gap-2.5 text-ink-2">
              <IconPin width={18} height={18} className="shrink-0 text-accent" />
              <span className="pt-1">{event.venue}</span>
            </p>
          )}
        </div>
      </div>
    </Link>
  );
}
