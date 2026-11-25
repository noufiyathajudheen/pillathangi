import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { BookForm } from "@/components/admin/book-form";
import type { Collection } from "@/lib/types";

export const metadata = { title: "Add a book" };

export default async function NewBook() {
  const { supabase } = await requireAdmin();
  const [{ data: collections }, { data: last }] = await Promise.all([
    supabase.from("collections").select("*").order("sort_order"),
    supabase.from("books").select("sort_order").order("sort_order", { ascending: false }).limit(1).maybeSingle(),
  ]);

  return (
    <>
      <p className="mb-2 text-xs"><Link href="/admin/books" className="link-underline">← Books</Link></p>
      <PageTitle>Add a book</PageTitle>
      <BookForm
        collections={(collections ?? []) as Collection[]}
        initial={{
          id: null,
          slug: "",
          title_ml: "",
          title_en: "",
          subtitle_ml: "",
          subtitle_en: "",
          description_ml: "",
          description_en: "",
          contents: [],
          language: "Malayalam",
          binding: "",
          published_year: null,
          isbn: "",
          status: "available",
          is_published: false,
          cover_path: null,
          collection_id: null,
          sort_order: (last?.sort_order ?? 0) + 1,
          contributors: [{ name_ml: "", name_en: "", role: "author" }],
          editions: [{ label_ml: "", label_en: "", price_inr: 0, pages: null, in_stock: true }],
          images: [],
        }}
      />
    </>
  );
}
