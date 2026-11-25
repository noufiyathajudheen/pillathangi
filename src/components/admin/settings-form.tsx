"use client";
import { useState, useTransition } from "react";
import { refreshJournal, saveSettings } from "@/app/admin/actions";
import { Card, Field } from "./ui";

type S = {
  whatsapp_number: string;
  free_postage_over: number | null;
  upi_id: string;
  announcement_ml: string;
  announcement_en: string;
  blogger_url: string;
  featured_book_slug: string;
};

export function SettingsForm({ initial, books }: { initial: S; books: { slug: string; title_ml: string; title_en: string | null }[] }) {
  const [s, setS] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof S>(k: K, v: S[K]) => setS((x) => ({ ...x, [k]: v }));

  return (
    <form
      className="max-w-3xl space-y-6"
      onSubmit={(e) => {
        e.preventDefault();
        start(async () => {
          const res = await saveSettings(s);
          setMsg(res.ok ? { ok: true, text: "Saved. The website updates within a few seconds." } : { ok: false, text: res.error });
        });
      }}
    >
      <Card title="Orders">
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="WhatsApp number for orders *" hint="With country code, e.g. +91 94472 62817">
            <input required value={s.whatsapp_number} onChange={(e) => set("whatsapp_number", e.target.value)} className="field" />
          </Field>
          <Field label="UPI ID" hint="Shown on the How to order page.">
            <input value={s.upi_id} onChange={(e) => set("upi_id", e.target.value)} className="field" />
          </Field>
          <Field label="Free postage on orders over (₹)" hint="Leave empty if there is no free postage.">
            <input type="number" min={0} value={s.free_postage_over ?? ""} onChange={(e) => set("free_postage_over", e.target.value ? Number(e.target.value) : null)} className="field" />
          </Field>
        </div>
      </Card>
      <Card title="Home page">
        <Field label="Book of the month">
          <select value={s.featured_book_slug} onChange={(e) => set("featured_book_slug", e.target.value)} className="field">
            <option value="">— First available book —</option>
            {books.map((b) => (
              <option key={b.slug} value={b.slug}>{b.title_en ? `${b.title_en} (${b.title_ml})` : b.title_ml}</option>
            ))}
          </select>
        </Field>
        <Field label="Announcement bar (Malayalam)">
          <input lang="ml" value={s.announcement_ml} onChange={(e) => set("announcement_ml", e.target.value)} className="field" />
        </Field>
        <Field label="Announcement bar (English)">
          <input value={s.announcement_en} onChange={(e) => set("announcement_en", e.target.value)} className="field" />
        </Field>
      </Card>
      <Card
        title="Journal"
        actions={
          <button
            type="button"
            className="text-sm link-underline"
            onClick={() =>
              start(async () => {
                const res = await refreshJournal();
                setMsg(res.ok ? { ok: true, text: "Journal refreshed from Blogger." } : { ok: false, text: res.error });
              })
            }
          >
            Refresh journal now
          </button>
        }
      >
        <Field label="Blogger address" hint="New posts appear on the site within an hour, or straight away with “Refresh journal now”.">
          <input type="url" value={s.blogger_url} onChange={(e) => set("blogger_url", e.target.value)} className="field" />
        </Field>
      </Card>
      <div className="flex items-center gap-4">
        <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : "Save settings"}</button>
        {msg && <p className={`text-sm ${msg.ok ? "text-forest" : "text-red-700"}`}>{msg.text}</p>}
      </div>
    </form>
  );
}
