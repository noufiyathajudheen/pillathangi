import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { CollectionsEditor } from "@/components/admin/collections-editor";
import type { Collection } from "@/lib/types";

export const metadata = { title: "Collections" };

export default async function AdminCollections() {
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: books }] = await Promise.all([
    supabase.from("collections").select("*").order("sort_order"),
    supabase.from("books").select("collection_id"),
  ]);
  if (error) throw new Error(error.message);
  const counts: Record<string, number> = {};
  for (const b of books ?? []) if (b.collection_id) counts[b.collection_id] = (counts[b.collection_id] ?? 0) + 1;

  return (
    <>
      <PageTitle>Collections</PageTitle>
      <CollectionsEditor collections={data as Collection[]} counts={counts} />
    </>
  );
}
