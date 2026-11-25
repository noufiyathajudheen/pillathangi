"use server";
import { refresh, updateTag } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";
import { requireAdmin } from "@/lib/auth";
import { TAGS } from "@/lib/data";
import { BLOG_TAG } from "@/lib/blogger";

export type ActionResult = { ok: true; id?: string } | { ok: false; error: string };

const slug = z.string().trim().min(1).max(80).regex(/^[a-z0-9]+(-[a-z0-9]+)*$/, "Use lowercase letters, numbers and hyphens");
const optText = z.string().trim().max(20000).nullish().transform((v) => (v ? v : null));
const optShort = z.string().trim().max(300).nullish().transform((v) => (v ? v : null));

// ---------------------------------------------------------------------------
// Books
// ---------------------------------------------------------------------------
const BookInput = z.object({
  id: z.string().uuid().nullish(),
  slug,
  title_ml: z.string().trim().min(1).max(300),
  title_en: optShort,
  subtitle_ml: optShort,
  subtitle_en: optShort,
  description_ml: optText,
  description_en: optText,
  contents: z.array(z.object({ title_ml: z.string().trim().min(1).max(300), title_en: optShort })).max(300),
  language: z.string().trim().min(1).max(50),
  binding: optShort,
  published_year: z.coerce.number().int().min(1800).max(2200).nullish().or(z.literal("").transform(() => null)),
  isbn: optShort,
  status: z.enum(["available", "forthcoming", "out_of_stock"]),
  is_published: z.boolean(),
  cover_path: optShort,
  collection_id: z.string().uuid().nullish().or(z.literal("").transform(() => null)),
  sort_order: z.coerce.number().int(),
  contributors: z
    .array(
      z.object({
        name_ml: z.string().trim().min(1).max(200),
        name_en: optShort,
        role: z.enum(["author", "translator", "editor", "commentator"]),
      }),
    )
    .max(20),
  editions: z
    .array(
      z.object({
        id: z.string().uuid().nullish(),
        label_ml: optShort,
        label_en: optShort,
        price_inr: z.coerce.number().int().min(0).max(1_000_000),
        pages: z.coerce.number().int().min(1).max(10000).nullish().or(z.literal("").transform(() => null)),
        in_stock: z.boolean(),
      }),
    )
    .max(20),
  images: z.array(z.object({ path: z.string().max(300), alt: optShort })).max(20),
});
export type BookInput = z.output<typeof BookInput>;

const fail = (e: { message: string }): ActionResult => ({ ok: false, error: e.message });

export async function saveBook(input: BookInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = BookInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const { id, contributors, editions, images, ...book } = parsed.data;
  if (book.is_published && book.status !== "forthcoming" && editions.length === 0) {
    return { ok: false, error: "Add at least one price before publishing (or mark the book as forthcoming)." };
  }

  // 1. The book row
  const res = id
    ? await supabase.from("books").update(book).eq("id", id).select("id").single()
    : await supabase.from("books").insert(book).select("id").single();
  if (res.error) return fail(res.error.code === "23505" ? { message: "That web address (slug) is already used by another book." } : res.error);
  const bookId = res.data.id as string;

  // 2. Contributors: replace
  let r = await supabase.from("book_contributors").delete().eq("book_id", bookId);
  if (r.error) return fail(r.error);
  if (contributors.length) {
    r = await supabase.from("book_contributors").insert(contributors.map((c, i) => ({ ...c, book_id: bookId, sort_order: i })));
    if (r.error) return fail(r.error);
  }

  // 3. Editions: keep ids stable (carts reference them), delete removed ones
  const keep = editions.filter((e) => e.id).map((e) => e.id!);
  const del = supabase.from("book_editions").delete().eq("book_id", bookId);
  r = keep.length ? await del.not("id", "in", `(${keep.join(",")})`) : await del;
  if (r.error) return fail(r.error);
  for (const [i, e] of editions.entries()) {
    const row = { ...e, id: undefined, book_id: bookId, sort_order: i };
    r = e.id
      ? await supabase.from("book_editions").update(row).eq("id", e.id).eq("book_id", bookId)
      : await supabase.from("book_editions").insert(row);
    if (r.error) return fail(r.error);
  }

  // 4. Gallery images: replace
  r = await supabase.from("book_images").delete().eq("book_id", bookId);
  if (r.error) return fail(r.error);
  if (images.length) {
    r = await supabase.from("book_images").insert(images.map((img, i) => ({ ...img, book_id: bookId, sort_order: i })));
    if (r.error) return fail(r.error);
  }

  updateTag(TAGS.books);
  return { ok: true, id: bookId };
}

export async function deleteBook(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("books").delete().eq("id", z.string().uuid().parse(id));
  if (error) return fail(error);
  updateTag(TAGS.books);
  updateTag(TAGS.reviews);
  redirect("/admin/books");
}

// ---------------------------------------------------------------------------
// Collections
// ---------------------------------------------------------------------------
const CollectionInput = z.object({
  id: z.string().uuid().nullish(),
  slug,
  name_ml: z.string().trim().min(1).max(200),
  name_en: z.string().trim().min(1).max(200),
  description_ml: optText,
  description_en: optText,
  sort_order: z.coerce.number().int(),
});

export async function saveCollection(input: z.input<typeof CollectionInput>): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = CollectionInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const { id, ...row } = parsed.data;
  const res = id
    ? await supabase.from("collections").update(row).eq("id", id)
    : await supabase.from("collections").insert(row);
  if (res.error) return fail(res.error);
  updateTag(TAGS.collections);
  updateTag(TAGS.books);
  refresh();
  return { ok: true };
}

export async function deleteCollection(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("collections").delete().eq("id", z.string().uuid().parse(id));
  if (error) return fail(error);
  updateTag(TAGS.collections);
  updateTag(TAGS.books);
  refresh();
  return { ok: true };
}

// ---------------------------------------------------------------------------
// Events
// ---------------------------------------------------------------------------
const EventInput = z.object({
  id: z.string().uuid().nullish(),
  slug,
  title_ml: z.string().trim().min(1).max(300),
  title_en: optShort,
  description_ml: optText,
  description_en: optText,
  starts_at: z.string().min(1),
  ends_at: z.string().nullish().transform((v) => (v ? v : null)),
  venue: optShort,
  address: optShort,
  map_url: z.string().trim().url().nullish().or(z.literal("").transform(() => null)),
  poster_path: optShort,
  registration_url: z.string().trim().url().nullish().or(z.literal("").transform(() => null)),
  contact_phone: optShort,
  is_published: z.boolean(),
});
export type EventInput = z.output<typeof EventInput>;

export async function saveEvent(input: EventInput): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = EventInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues.map((i) => `${i.path.join(".")}: ${i.message}`).join("; ") };
  const { id, ...row } = parsed.data;
  const res = id
    ? await supabase.from("events").update(row).eq("id", id).select("id").single()
    : await supabase.from("events").insert(row).select("id").single();
  if (res.error) return fail(res.error.code === "23505" ? { message: "That web address (slug) is already used." } : res.error);
  updateTag(TAGS.events);
  return { ok: true, id: res.data.id };
}

export async function deleteEvent(id: string): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const { error } = await supabase.from("events").delete().eq("id", z.string().uuid().parse(id));
  if (error) return fail(error);
  updateTag(TAGS.events);
  redirect("/admin/events");
}

// ---------------------------------------------------------------------------
// Reviews
// ---------------------------------------------------------------------------
export async function setReviewStatus(id: string, status: "approved" | "hidden" | "pending"): Promise<void> {
  const { supabase } = await requireAdmin();
  await supabase.from("reviews").update({ status: z.enum(["approved", "hidden", "pending"]).parse(status) }).eq("id", z.string().uuid().parse(id));
  updateTag(TAGS.reviews);
  refresh();
}

export async function deleteReview(id: string): Promise<void> {
  const { supabase } = await requireAdmin();
  await supabase.from("reviews").delete().eq("id", z.string().uuid().parse(id));
  updateTag(TAGS.reviews);
  refresh();
}

// ---------------------------------------------------------------------------
// Settings
// ---------------------------------------------------------------------------
const SettingsInput = z.object({
  whatsapp_number: z.string().trim().regex(/^\+?[\d\s-]{10,16}$/, "Enter a phone number with country code, e.g. +91 94472 62817").transform((v) => v.replace(/\D/g, "")),
  free_postage_over: z.coerce.number().int().min(0).nullish().or(z.literal("").transform(() => null)),
  upi_id: optShort,
  announcement_ml: optShort,
  announcement_en: optShort,
  blogger_url: z.string().trim().url().nullish().or(z.literal("").transform(() => null)),
  featured_book_slug: z.string().nullish().transform((v) => (v ? v : null)),
});

export async function saveSettings(input: z.input<typeof SettingsInput>): Promise<ActionResult> {
  const { supabase } = await requireAdmin();
  const parsed = SettingsInput.safeParse(input);
  if (!parsed.success) return { ok: false, error: parsed.error.issues[0].message };
  const rows = Object.entries(parsed.data).map(([key, value]) => ({ key, value, updated_at: new Date().toISOString() }));
  const { error } = await supabase.from("settings").upsert(rows);
  if (error) return fail(error);
  updateTag(TAGS.settings);
  updateTag(BLOG_TAG);
  return { ok: true };
}

export async function refreshJournal(): Promise<ActionResult> {
  await requireAdmin();
  updateTag(BLOG_TAG);
  return { ok: true };
}
