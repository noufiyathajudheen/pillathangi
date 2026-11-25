import "server-only";
import { createClient } from "@supabase/supabase-js";
import { SUPABASE_URL } from "./env";

const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";
export const hasServiceKey = Boolean(SUPABASE_URL && SERVICE_KEY);

/**
 * Bypasses row level security. Server-only: never import from client code, and use only
 * for writes the server has already validated (reader reviews).
 */
export function serviceClient() {
  return createClient(SUPABASE_URL, SERVICE_KEY, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}
