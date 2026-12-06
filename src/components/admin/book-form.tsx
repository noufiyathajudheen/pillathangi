"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { deleteBook, saveBook, type BookInput } from "@/app/admin/actions";
import { slugify } from "@/lib/format";
import { IconOut } from "@/components/icons";
import { Card, Field } from "./ui";
import { ImageUpload } from "./image-upload";
import type { Collection } from "@/lib/types";

type Contributor = BookInput["contributors"][number];
type Edition = BookInput["editions"][number];
type Img = BookInput["images"][number];

const ROLES: { value: Contributor["role"]; label: string }[] = [
  { value: "author", label: "Author" },
  { value: "translator", label: "Translator" },
  { value: "editor", label: "Editor / Tamil publisher" },
  { value: "commentator", label: "Commentary" },
];

/** Chapters as text: one per line, "Malayalam | English" (English optional). */
const contentsToText = (c: BookInput["contents"]) => c.map((x) => (x.title_en ? `${x.title_ml} | ${x.title_en}` : x.title_ml)).join("\n");
const textToContents = (s: string) =>
  s
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean)
    .map((l) => {
      const [ml, en] = l.split("|").map((x) => x.trim());
      return { title_ml: ml, title_en: en || null };
    });

export function BookForm({ initial, collections }: { initial: BookInput; collections: Collection[] }) {
  const router = useRouter();
  const [book, setBook] = useState<BookInput>(initial);
  const [contentsText, setContentsText] = useState(contentsToText(initial.contents));
  const [slugTouched, setSlugTouched] = useState(Boolean(initial.id));
  const [message, setMessage] = useState<{ ok: boolean; text: string } | null>(null);
  const [pending, start] = useTransition();

  const set = <K extends keyof BookInput>(k: K, v: BookInput[K]) => setBook((b) => ({ ...b, [k]: v }));
  const setList = <T,>(key: "contributors" | "editions" | "images", fn: (list: T[]) => T[]) =>
    setBook((b) => ({ ...b, [key]: fn(b[key] as T[]) }));

  function save(e: React.FormEvent) {
    e.preventDefault();
    setMessage(null);
    start(async () => {
      const res = await saveBook({
        ...book,
        contents: textToContents(contentsText),
        images: book.images.filter((i) => i.path),
      });
      if (!res.ok) return setMessage({ ok: false, text: res.error });
      setMessage({ ok: true, text: "Saved. The website updates within a few seconds." });
      if (!book.id && res.id) router.replace(`/admin/books/${res.id}`);
      else router.refresh();
    });
  }

  return (
    <form onSubmit={save} className="grid gap-6 xl:grid-cols-[1fr_320px]">
      <div className="space-y-6">
        <Card title="Basics">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Title (Malayalam) *">
              <input
                lang="ml"
                required
                value={book.title_ml}
                onChange={(e) => set("title_ml", e.target.value)}
                className="field"
              />
            </Field>
            <Field label="Title (English / transliterated)">
              <input
                value={book.title_en ?? ""}
                onChange={(e) => {
                  set("title_en", e.target.value);
                  if (!slugTouched) set("slug", slugify(e.target.value));
                }}
                className="field"
              />
            </Field>
            <Field label="Subtitle (Malayalam)">
              <input lang="ml" value={book.subtitle_ml ?? ""} onChange={(e) => set("subtitle_ml", e.target.value)} className="field" />
            </Field>
            <Field label="Subtitle (English)">
              <input value={book.subtitle_en ?? ""} onChange={(e) => set("subtitle_en", e.target.value)} className="field" />
            </Field>
            <Field label="Web address *" hint={`pillathaangi.com/ml/books/${book.slug || "…"}`}>
              <input
                required
                value={book.slug}
                onChange={(e) => {
                  setSlugTouched(true);
                  set("slug", slugify(e.target.value));
                }}
                className="field"
              />
            </Field>
            <Field label="Collection">
              <select value={book.collection_id ?? ""} onChange={(e) => set("collection_id", e.target.value || null)} className="field">
                <option value="">— None —</option>
                {collections.map((c) => (
                  <option key={c.id} value={c.id}>{c.name_en}</option>
                ))}
              </select>
            </Field>
          </div>
        </Card>

        <Card
          title="Author, translator, editor"
          actions={
            <button
              type="button"
              className="text-sm link-underline"
              onClick={() => setList<Contributor>("contributors", (l) => [...l, { name_ml: "", name_en: "", role: l.length ? "translator" : "author" }])}
            >
              + Add person
            </button>
          }
        >
          {book.contributors.length === 0 && <p className="text-sm text-muted">No one added yet.</p>}
          {book.contributors.map((c, i) => (
            <div key={i} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_180px_auto]">
              <Field label="Name (Malayalam)">
                <input lang="ml" required value={c.name_ml} onChange={(e) => setList<Contributor>("contributors", (l) => l.map((x, j) => (j === i ? { ...x, name_ml: e.target.value } : x)))} className="field" />
              </Field>
              <Field label="Name (English)">
                <input value={c.name_en ?? ""} onChange={(e) => setList<Contributor>("contributors", (l) => l.map((x, j) => (j === i ? { ...x, name_en: e.target.value } : x)))} className="field" />
              </Field>
              <Field label="Role">
                <select value={c.role} onChange={(e) => setList<Contributor>("contributors", (l) => l.map((x, j) => (j === i ? { ...x, role: e.target.value as Contributor["role"] } : x)))} className="field">
                  {ROLES.map((r) => <option key={r.value} value={r.value}>{r.label}</option>)}
                </select>
              </Field>
              <button type="button" onClick={() => setList<Contributor>("contributors", (l) => l.filter((_, j) => j !== i))} className="mb-3 text-xs text-danger link-underline">
                Remove
              </button>
            </div>
          ))}
        </Card>

        <Card
          title="Prices and parts"
          actions={
            <button
              type="button"
              className="text-sm link-underline"
              onClick={() => setList<Edition>("editions", (l) => [...l, { label_ml: "", label_en: "", price_inr: 0, pages: null, in_stock: true }])}
            >
              + Add price
            </button>
          }
        >
          <p className="text-xs text-muted">
            One row for a single book. For a book sold in parts, add a row per part and one for the full set (label each row).
          </p>
          {book.editions.map((e, i) => (
            <div key={e.id ?? `new-${i}`} className="grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_110px_100px_auto_auto]">
              <Field label="Label (Malayalam)">
                <input lang="ml" placeholder="e.g. ഒന്നാംഭാഗം" value={e.label_ml ?? ""} onChange={(ev) => setList<Edition>("editions", (l) => l.map((x, j) => (j === i ? { ...x, label_ml: ev.target.value } : x)))} className="field" />
              </Field>
              <Field label="Label (English)">
                <input placeholder="e.g. Part 1" value={e.label_en ?? ""} onChange={(ev) => setList<Edition>("editions", (l) => l.map((x, j) => (j === i ? { ...x, label_en: ev.target.value } : x)))} className="field" />
              </Field>
              <Field label="Price (₹) *">
                <input type="number" min={0} required value={e.price_inr} onChange={(ev) => setList<Edition>("editions", (l) => l.map((x, j) => (j === i ? { ...x, price_inr: Number(ev.target.value) } : x)))} className="field" />
              </Field>
              <Field label="Pages">
                <input type="number" min={1} value={e.pages ?? ""} onChange={(ev) => setList<Edition>("editions", (l) => l.map((x, j) => (j === i ? { ...x, pages: ev.target.value ? Number(ev.target.value) : null } : x)))} className="field" />
              </Field>
              <label className="mb-3 flex items-center gap-2 text-sm">
                <input type="checkbox" checked={e.in_stock} onChange={(ev) => setList<Edition>("editions", (l) => l.map((x, j) => (j === i ? { ...x, in_stock: ev.target.checked } : x)))} className="accent-forest" />
                In stock
              </label>
              <button type="button" onClick={() => setList<Edition>("editions", (l) => l.filter((_, j) => j !== i))} className="mb-3 text-xs text-danger link-underline">
                Remove
              </button>
            </div>
          ))}
        </Card>

        <Card title="Description and contents">
          <Field label="Description (Malayalam)" hint="Leave a blank line between paragraphs.">
            <textarea lang="ml" rows={10} value={book.description_ml ?? ""} onChange={(e) => set("description_ml", e.target.value)} className="field" />
          </Field>
          <Field label="Description (English, optional)">
            <textarea rows={5} value={book.description_en ?? ""} onChange={(e) => set("description_en", e.target.value)} className="field" />
          </Field>
          <Field label="Chapters" hint="One chapter per line. Add an English name after a | if you like, e.g. ഒന്നാം അധ്യായം | Chapter 1">
            <textarea lang="ml" rows={8} value={contentsText} onChange={(e) => setContentsText(e.target.value)} className="field" />
          </Field>
        </Card>

        <Card title="Details">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <Field label="Language">
              <input value={book.language} onChange={(e) => set("language", e.target.value)} className="field" />
            </Field>
            <Field label="Binding">
              <input placeholder="Paperback / Hardback" value={book.binding ?? ""} onChange={(e) => set("binding", e.target.value)} className="field" />
            </Field>
            <Field label="Year published">
              <input type="number" value={book.published_year ?? ""} onChange={(e) => set("published_year", e.target.value ? Number(e.target.value) : null)} className="field" />
            </Field>
            <Field label="ISBN">
              <input value={book.isbn ?? ""} onChange={(e) => set("isbn", e.target.value)} className="field" />
            </Field>
          </div>
        </Card>
      </div>

      <div className="space-y-6">
        <Card title="Publish">
          <label className="flex items-center gap-2 text-sm">
            <input type="checkbox" checked={book.is_published} onChange={(e) => set("is_published", e.target.checked)} className="accent-forest" />
            Show on the website
          </label>
          <Field label="Status">
            <select value={book.status} onChange={(e) => set("status", e.target.value as BookInput["status"])} className="field">
              <option value="available">Available</option>
              <option value="forthcoming">Forthcoming</option>
              <option value="out_of_stock">Out of stock</option>
            </select>
          </Field>
          <Field label="Position in lists" hint="Lower numbers show first.">
            <input type="number" value={book.sort_order} onChange={(e) => set("sort_order", Number(e.target.value))} className="field" />
          </Field>
          <button type="submit" disabled={pending} className="btn btn-primary w-full">
            {pending ? "Saving…" : "Save"}
          </button>
          {message && <p className={`text-sm ${message.ok ? "text-forest" : "text-danger"}`}>{message.text}</p>}
          {book.id && (
            <div className="flex justify-between border-t border-line pt-4 text-sm">
              <Link href={`/ml/books/${initial.slug}`} target="_blank" className="link-underline">View on site <IconOut className="inline" /></Link>
              <button
                type="button"
                className="text-danger link-underline"
                onClick={() => {
                  if (window.confirm("Delete this book permanently? Its reviews are deleted too. This cannot be undone.")) {
                    start(async () => {
                      const res = await deleteBook(book.id!);
                      if (res && !res.ok) setMessage({ ok: false, text: res.error });
                    });
                  }
                }}
              >
                Delete book
              </button>
            </div>
          )}
        </Card>

        <Card title="Cover">
          <ImageUpload bucket="covers" label="Front cover" value={book.cover_path ?? null} onChange={(p) => set("cover_path", p)} />
          <p className="text-xs text-muted">Without a photo, the site shows a designed cover with the title.</p>
        </Card>

        <Card
          title="More photos"
          actions={
            <button type="button" className="text-sm link-underline" onClick={() => setList<Img>("images", (l) => [...l, { path: "", alt: "" }])}>
              + Add
            </button>
          }
        >
          {book.images.map((img, i) => (
            <div key={i}>
              <ImageUpload
                bucket="book-images"
                label={`Photo ${i + 1}`}
                aspect="aspect-[4/3]"
                value={img.path || null}
                onChange={(p) => setList<Img>("images", (l) => (p ? l.map((x, j) => (j === i ? { ...x, path: p } : x)) : l.filter((_, j) => j !== i)))}
              />
            </div>
          ))}
          {book.images.length === 0 && <p className="text-xs text-muted">Back cover, sample pages, etc.</p>}
        </Card>
      </div>
    </form>
  );
}
