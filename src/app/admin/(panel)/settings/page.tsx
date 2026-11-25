import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { SettingsForm } from "@/components/admin/settings-form";

export const metadata = { title: "Settings" };

export default async function AdminSettings() {
  const { supabase } = await requireAdmin();
  const [{ data: rows }, { data: books }] = await Promise.all([
    supabase.from("settings").select("key, value"),
    supabase.from("books").select("slug, title_ml, title_en").eq("is_published", true).order("sort_order"),
  ]);
  const s = Object.fromEntries((rows ?? []).map((r) => [r.key, r.value])) as Record<string, string | number | null>;

  return (
    <>
      <PageTitle>Settings</PageTitle>
      <SettingsForm
        books={books ?? []}
        initial={{
          whatsapp_number: String(s.whatsapp_number ?? ""),
          free_postage_over: (s.free_postage_over as number | null) ?? null,
          upi_id: (s.upi_id as string | null) ?? "",
          announcement_ml: (s.announcement_ml as string | null) ?? "",
          announcement_en: (s.announcement_en as string | null) ?? "",
          blogger_url: (s.blogger_url as string | null) ?? "",
          featured_book_slug: (s.featured_book_slug as string | null) ?? "",
        }}
      />
    </>
  );
}
