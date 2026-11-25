export const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const SUPABASE_ANON_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** False until a Supabase project is connected; the public site then serves data/books.json. */
export const hasSupabase = Boolean(SUPABASE_URL && SUPABASE_ANON_KEY);

/** Public URL of a file in a public storage bucket ("covers/abc.webp" → https://…). */
export function storageUrl(path: string | null | undefined): string | null {
  if (!path) return null;
  if (/^https?:\/\//.test(path)) return path;
  if (path.startsWith("/")) return path;
  if (!SUPABASE_URL) return null;
  return `${SUPABASE_URL}/storage/v1/object/public/${path}`;
}
