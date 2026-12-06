"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteEvent, saveEvent, type EventInput } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import { IconOut } from "@/components/icons";
import { Card, Field } from "./ui";
import { ImageUpload } from "./image-upload";

/** Times are entered and shown in India time (IST, +05:30). */
export const isoToIst = (iso: string | null | undefined) => {
  if (!iso) return "";
  const d = new Date(new Date(iso).getTime() + 5.5 * 3600 * 1000);
  return d.toISOString().slice(0, 16);
};
const istToIso = (local: string) => (local ? new Date(`${local}:00+05:30`).toISOString() : "");

export function EventForm({ initial }: { initial: EventInput }) {
  const router = useRouter();
  const [ev, setEv] = useState(initial);
  const [start, setStart] = useState(isoToIst(initial.starts_at));
  const [end, setEnd] = useState(isoToIst(initial.ends_at));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, startTransition] = useTransition();
  const set = <K extends keyof EventInput>(k: K, v: EventInput[K]) => setEv((e) => ({ ...e, [k]: v }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    startTransition(async () => {
      const res = await saveEvent({ ...ev, starts_at: istToIso(start), ends_at: end ? istToIso(end) : null });
      if (!res.ok) return setMessage({ ok: false, text: res.error });
      setMessage({ ok: true, text: "Saved." });
      if (!ev.id && res.id) router.replace(`/admin/events/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card title="Event">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title (Malayalam) *">
              <input lang="ml" required value={ev.title_ml} onChange={(e) => set("title_ml", e.target.value)} className="field" />
            </Field>
            <Field label="Title (English)">
              <input
                value={ev.title_en ?? ""}
                onChange={(e) => {
                  set("title_en", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value));
                }}
                className="field"
              />
            </Field>
            <Field label="Starts (India time) *">
              <input type="datetime-local" required value={start} onChange={(e) => setStart(e.target.value)} className="field" />
            </Field>
            <Field label="Ends (optional)">
              <input type="datetime-local" value={end} min={start} onChange={(e) => setEnd(e.target.value)} className="field" />
            </Field>
            <Field label="Web address *" hint={`pillathaangi.com/ml/events/${ev.slug || "…"}`}>
              <input
                required
                value={ev.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
                className="field"
              />
            </Field>
          </div>
        </Card>
        <Card title="Place">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Venue">
              <input value={ev.venue ?? ""} onChange={(e) => set("venue", e.target.value)} className="field" />
            </Field>
            <Field label="Address">
              <input value={ev.address ?? ""} onChange={(e) => set("address", e.target.value)} className="field" />
            </Field>
            <Field label="Google Maps link" className="sm:col-span-2">
              <input type="url" placeholder="https://maps.app.goo.gl/…" value={ev.map_url ?? ""} onChange={(e) => set("map_url", e.target.value)} className="field" />
            </Field>
          </div>
        </Card>
        <Card title="Description and registration">
          <Field label="Description (Malayalam)">
            <textarea lang="ml" rows={8} value={ev.description_ml ?? ""} onChange={(e) => set("description_ml", e.target.value)} className="field" />
          </Field>
          <Field label="Description (English)">
            <textarea rows={5} value={ev.description_en ?? ""} onChange={(e) => set("description_en", e.target.value)} className="field" />
          </Field>
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="WhatsApp number for registration" hint="Leave empty to use the shop's number.">
              <input value={ev.contact_phone ?? ""} onChange={(e) => set("contact_phone", e.target.value)} className="field" />
            </Field>
            <Field label="Registration link (optional)">
              <input type="url" value={ev.registration_url ?? ""} onChange={(e) => set("registration_url", e.target.value)} className="field" />
            </Field>
          </div>
        </Card>
      </div>
      <div className="space-y-6">
        <Card title="Publish">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={ev.is_published} onChange={(e) => set("is_published", e.target.checked)} className="accent-forest" />
            Show on the website
          </label>
          <button type="submit" disabled={pending} className="btn btn-primary w-full">{pending ? "Saving…" : "Save"}</button>
          {message && <p className={`text-sm ${message.ok ? "text-forest" : "text-danger"}`}>{message.text}</p>}
          {ev.id && (
            <div className="flex justify-between border-t border-line pt-4 text-sm">
              <Link href={`/ml/events/${initial.slug}`} target="_blank" className="link-underline">View on site <IconOut className="inline" /></Link>
              <button
                type="button"
                className="text-danger link-underline"
                onClick={() => {
                  if (window.confirm("Delete this event permanently? This cannot be undone.")) {
                    startTransition(async () => {
                      const res = await deleteEvent(ev.id!);
                      if (res && !res.ok) setMessage({ ok: false, text: res.error });
                    });
                  }
                }}
              >
                Delete event
              </button>
            </div>
          )}
        </Card>
        <Card title="Poster">
          <ImageUpload bucket="events" label="Poster image" aspect="aspect-[3/4]" value={ev.poster_path ?? null} onChange={(p) => set("poster_path", p)} />
        </Card>
      </div>
    </form>
  );
}
