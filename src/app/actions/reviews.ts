"use server";
import { createHash } from "node:crypto";
import { headers } from "next/headers";
import { z } from "zod";
import { hasServiceKey, serviceClient } from "@/lib/supabase/service";

const ReviewSchema = z.object({
  bookId: z.string().uuid(),
  name: z.string().trim().min(1).max(80),
  town: z.string().trim().max(80).optional().default(""),
  role: z.string().trim().max(80).optional().default(""),
  rating: z.coerce.number().int().min(1).max(5),
  body: z.string().trim().min(3).max(2000),
  startedAt: z.coerce.number().int().positive(),
});

export type ReviewState = { status: "idle" | "ok" | "error"; message?: string };

const MIN_FILL_MS = 4000; // people take longer than this to write a review
const PER_IP_PER_HOUR = 3;
const MAX_PENDING = 100; // stop accepting if the moderation queue floods

async function ipHash() {
  const h = await headers();
  // Vercel sets x-forwarded-for / x-real-ip.
  const ip = h.get("x-real-ip") ?? h.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  const salt = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
  return createHash("sha256").update(`${salt}:${ip}`).digest("hex").slice(0, 32);
}

/**
 * Saves a reader review as "pending"; it appears only after an admin approves it.
 * Spam checks: hidden honeypot field, minimum fill time, per-IP hourly limit, queue cap.
 */
export async function submitReview(_prev: ReviewState, form: FormData): Promise<ReviewState> {
  // Bots that fill the hidden field get a fake success and nothing is saved.
  if (String(form.get("website") ?? "")) return { status: "ok" };

  const parsed = ReviewSchema.safeParse(Object.fromEntries(form));
  if (!parsed.success) return { status: "error", message: "invalid" };
  if (Date.now() - parsed.data.startedAt < MIN_FILL_MS) return { status: "ok" };
  if (!hasServiceKey) return { status: "error", message: "not-configured" };

  const db = serviceClient();
  const hash = await ipHash();
  const hourAgo = new Date(Date.now() - 3600_000).toISOString();

  const [recent, pending, book] = await Promise.all([
    db.from("reviews").select("id", { count: "exact", head: true }).eq("ip_hash", hash).gte("created_at", hourAgo),
    db.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    db.from("books").select("id").eq("id", parsed.data.bookId).eq("is_published", true).maybeSingle(),
  ]);
  if (!book.data) return { status: "error", message: "invalid" };
  if ((recent.count ?? 0) >= PER_IP_PER_HOUR || (pending.count ?? 0) >= MAX_PENDING) {
    return { status: "error", message: "rate-limited" };
  }

  const r = parsed.data;
  const { error } = await db.from("reviews").insert({
    book_id: r.bookId,
    name: r.name,
    town: r.town || null,
    role: r.role || null,
    rating: r.rating,
    body: r.body,
    status: "pending",
    ip_hash: hash,
  });
  if (error) return { status: "error", message: "save" };
  return { status: "ok" };
}
