"use client";
import { useState, useTransition } from "react";
import { deleteCollection, saveCollection } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import { Card, Field } from "./ui";
import type { Collection } from "@/lib/types";

type Draft = Omit<Collection, "id" | "image_path"> & { id: string | null };

function CollectionCard({ initial, count }: { initial: Draft; count: number }) {
  const [c, setC] = useState(initial);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();
  const set = <K extends keyof Draft>(k: K, v: Draft[K]) => setC((x) => ({ ...x, [k]: v }));

  return (
    <Card title={c.id ? `${c.name_en} · ${count} books` : "New collection"}>
      <form
        className="grid gap-4 sm:grid-cols-2"
        onSubmit={(e) => {
          e.preventDefault();
          start(async () => {
            const res = await saveCollection(c);
            setMsg(res.ok ? { ok: true, text: "Saved." } : { ok: false, text: res.error });
            if (res.ok && !c.id) setC(initial);
          });
        }}
      >
        <Field label="Name (Malayalam) *">
          <input lang="ml" required value={c.name_ml} onChange={(e) => set("name_ml", e.target.value)} className="field" />
        </Field>
        <Field label="Name (English) *">
          <input
            required
            value={c.name_en}
            onChange={(e) => {
              set("name_en", e.target.value);
              if (!c.id) set("slug", slugify(e.target.value));
            }}
            className="field"
          />
        </Field>
        <Field label="Description (Malayalam)">
          <textarea lang="ml" rows={3} value={c.description_ml ?? ""} onChange={(e) => set("description_ml", e.target.value)} className="field" />
        </Field>
        <Field label="Description (English)">
          <textarea rows={3} value={c.description_en ?? ""} onChange={(e) => set("description_en", e.target.value)} className="field" />
        </Field>
        <Field label="Web address">
          <input required value={c.slug} onChange={(e) => set("slug", slugify(e.target.value))} className="field font-mono text-sm" />
        </Field>
        <Field label="Order">
          <input type="number" value={c.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} className="field" />
        </Field>
        <div className="flex items-center gap-4 sm:col-span-2">
          <button type="submit" disabled={pending} className="btn btn-primary">{pending ? "Saving…" : c.id ? "Save" : "Add collection"}</button>
          {c.id && (
            <button
              type="button"
              className="text-sm text-red-700 link-underline"
              onClick={() => {
                if (window.confirm(`Delete "${c.name_en}"? Its ${count} books stay on the site without a collection.`)) {
                  start(async () => {
                    const res = await deleteCollection(c.id!);
                    if (!res.ok) setMsg({ ok: false, text: res.error });
                  });
                }
              }}
            >
              Delete
            </button>
          )}
          {msg && <p className={`text-sm ${msg.ok ? "text-forest" : "text-red-700"}`}>{msg.text}</p>}
        </div>
      </form>
    </Card>
  );
}

export function CollectionsEditor({ collections, counts }: { collections: Collection[]; counts: Record<string, number> }) {
  const empty: Draft = { id: null, slug: "", name_ml: "", name_en: "", description_ml: "", description_en: "", sort_order: collections.length + 1 };
  return (
    <div className="space-y-6">
      {collections.map((c) => (
        <CollectionCard key={c.id} initial={c} count={counts[c.id] ?? 0} />
      ))}
      <CollectionCard key={`new-${collections.length}`} initial={empty} count={0} />
    </div>
  );
}
