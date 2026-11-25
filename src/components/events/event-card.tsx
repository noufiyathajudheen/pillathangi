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

export function EventCard({ event, locale }: { event: SiteEvent; locale: Locale }) {
  const poster = storageUrl(event.poster_path);
  return (
    <Link href={`/${locale}/events/${event.slug}`} className="group grid grid-cols-[96px_1fr] gap-4 border-t border-line py-5 sm:grid-cols-[128px_1fr]">
      <div className="relative aspect-[3/4] overflow-hidden bg-panel">
        {poster ? (
          <Image src={poster} alt="" fill sizes="128px" className="object-cover" />
        ) : (
          <div className="grid h-full place-items-center text-sage">
            <IconCalendar width={28} height={28} />
          </div>
        )}
      </div>
      <div className="space-y-1.5">
        <p className="flex items-center gap-1.5 text-xs text-muted">
          <IconCalendar width={14} height={14} />
          <EventDate event={event} locale={locale} />
        </p>
        <h3 className="font-serif text-xl leading-snug group-hover:underline">{pick(locale, event.title_ml, event.title_en)}</h3>
        {event.venue && (
          <p className="flex items-center gap-1.5 text-sm text-muted">
            <IconPin width={14} height={14} />
            {event.venue}
          </p>
        )}
      </div>
    </Link>
  );
}
