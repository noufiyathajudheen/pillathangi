// Verifies the Supabase project is set up. Never prints keys.
// Usage: node --env-file=.env.local scripts/check-supabase.mjs
import { createClient } from "@supabase/supabase-js";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

let failed = 0;
const ok = (label, pass, detail = "") => {
  if (!pass) failed++;
  console.log(`${pass ? "OK  " : "FAIL"} ${label}${detail ? ` — ${detail}` : ""}`);
};

ok("NEXT_PUBLIC_SUPABASE_URL set", Boolean(url && /^https:\/\/.+\.supabase\.co\/?$/.test(url)), url ? new URL(url).hostname : "missing");
ok("NEXT_PUBLIC_SUPABASE_ANON_KEY set", Boolean(anonKey && anonKey.length > 20) && !anonKey.startsWith("sb_secret_"), "publishable / anon key");
ok("SUPABASE_SERVICE_ROLE_KEY set", Boolean(serviceKey && serviceKey.length > 20));
ok("anon and service keys are different", anonKey !== serviceKey);
if (!url || !anonKey) process.exit(1);

const anon = createClient(url, anonKey, { auth: { persistSession: false } });
const books = await anon.from("books").select("slug", { count: "exact" });
ok("schema installed (books table readable)", !books.error, books.error?.message);
ok("seed loaded (14 published books visible)", books.count === 14, `found ${books.count ?? 0}`);

const editions = await anon.from("book_editions").select("id", { count: "exact", head: true });
ok("prices loaded", (editions.count ?? 0) >= 16, `found ${editions.count ?? 0}`);

const settings = await anon.from("settings").select("key");
ok("settings loaded", (settings.data?.length ?? 0) >= 6, `found ${settings.data?.length ?? 0}`);

const write = await anon.from("books").insert({ slug: "rls-check", title_ml: "x" });
ok("visitors cannot add books (security rules on)", Boolean(write.error));

const reviewWrite = await anon.from("reviews").insert({ book_id: "00000000-0000-0000-0000-000000000000", name: "x", rating: 5, body: "xxx" });
ok("visitors cannot write reviews directly", Boolean(reviewWrite.error));

if (serviceKey) {
  const svc = createClient(url, serviceKey, { auth: { persistSession: false } });
  const { data: buckets, error } = await svc.storage.listBuckets();
  const names = (buckets ?? []).map((b) => b.id).sort();
  ok("storage buckets created", !error && ["book-images", "covers", "events", "site"].every((b) => names.includes(b)), names.join(", ") || error?.message);
  const admins = await svc.from("admins").select("user_id", { count: "exact", head: true });
  ok("at least one admin user", (admins.count ?? 0) > 0, `found ${admins.count ?? 0} (create one: README step 4–5)`);
}

console.log(failed ? `\n${failed} check(s) failed.` : "\nAll checks passed.");
process.exit(failed ? 1 : 0);
