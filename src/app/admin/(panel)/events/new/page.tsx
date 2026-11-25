import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { EventForm } from "@/components/admin/event-form";

export const metadata = { title: "Add an event" };

export default async function NewEvent() {
  await requireAdmin();
  return (
    <>
      <p className="mb-2 text-xs"><Link href="/admin/events" className="link-underline">← Events</Link></p>
      <PageTitle>Add an event</PageTitle>
      <EventForm
        initial={{
          id: null,
          slug: "",
          title_ml: "",
          title_en: "",
          description_ml: "",
          description_en: "",
          starts_at: "",
          ends_at: null,
          venue: "",
          address: "",
          map_url: "",
          poster_path: null,
          registration_url: "",
          contact_phone: "",
          is_published: false,
        }}
      />
    </>
  );
}
