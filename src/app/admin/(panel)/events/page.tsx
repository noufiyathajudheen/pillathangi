import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { Badge, PageTitle } from "@/components/admin/ui";
import type { SiteEvent } from "@/lib/types";

export const metadata = { title: "Events" };

export default async function AdminEvents() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("events").select("*").order("starts_at", { ascending: false });
  if (error) throw new Error(error.message);
  const events = data as SiteEvent[];
  const now = new Date().toISOString();

  return (
    <>
      <PageTitle actions={<Link href="/admin/events/new" className="btn btn-primary">Add an event</Link>}>Events</PageTitle>
      {events.length === 0 ? (
        <p className="text-sm text-muted">No events yet.</p>
      ) : (
        <ul className="divide-y divide-line border border-line bg-white">
          {events.map((e) => (
            <li key={e.id}>
              <Link href={`/admin/events/${e.id}`} className="flex flex-wrap items-center justify-between gap-2 px-4 py-3 text-sm hover:bg-panel">
                <span>
                  {e.title_en || e.title_ml}
                  <span className="ml-2 text-xs text-muted">{formatDate(e.starts_at, "en")}</span>
                </span>
                <span className="space-x-1">
                  {(e.ends_at ?? e.starts_at) < now && <Badge>Past</Badge>}
                  {e.is_published ? <Badge tone="green">On site</Badge> : <Badge>Hidden</Badge>}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
