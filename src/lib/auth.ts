import "server-only";
import { redirect } from "next/navigation";
import { hasSupabase } from "./supabase/env";
import { serverClient } from "./supabase/server";

export type AdminUser = { id: string; email: string | null };

/** The signed-in admin, or null. Reads the session cookie, so call it inside a Suspense boundary. */
export async function getAdmin(): Promise<AdminUser | null> {
  if (!hasSupabase) return null;
  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) return null;
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) return null;
  return { id: data.user.id, email: data.user.email ?? null };
}

/** For admin pages and server actions: redirects to the login page unless an admin is signed in. */
export async function requireAdmin(): Promise<{ admin: AdminUser; supabase: Awaited<ReturnType<typeof serverClient>> }> {
  if (!hasSupabase) redirect("/admin/login");
  const supabase = await serverClient();
  const { data } = await supabase.auth.getUser();
  if (!data.user) redirect("/admin/login");
  const { data: isAdmin } = await supabase.rpc("is_admin");
  if (!isAdmin) redirect("/admin/login?error=not-admin");
  return { admin: { id: data.user.id, email: data.user.email ?? null }, supabase };
}
