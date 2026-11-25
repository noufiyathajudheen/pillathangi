import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { EventForm } from "@/components/admin/event-form";
import type { SiteEvent } from "@/lib/types";

export const metadata = { title: "Edit event" };

export default async function EditEvent({ params }: PageProps<"/admin/events/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase.from("events").select("*").eq("id", id).maybeSingle();
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const e = data as SiteEvent & { updated_at: string };

  return (
    <>
      <p className="mb-2 text-xs"><Link href="/admin/events" className="link-underline">← Events</Link></p>
      <PageTitle>{e.title_en || e.title_ml}</PageTitle>
      <EventForm
        key={e.updated_at}
        initial={{
          id: e.id,
          slug: e.slug,
          title_ml: e.title_ml,
          title_en: e.title_en,
          description_ml: e.description_ml,
          description_en: e.description_en,
          starts_at: e.starts_at,
          ends_at: e.ends_at,
          venue: e.venue,
          address: e.address,
          map_url: e.map_url,
          poster_path: e.poster_path,
          registration_url: e.registration_url,
          contact_phone: e.contact_phone,
          is_published: e.is_published,
        }}
      />
    </>
  );
}
