import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { PageTitle } from "@/components/admin/ui";
import { BookForm } from "@/components/admin/book-form";
import type { Book, Collection } from "@/lib/types";

export const metadata = { title: "Edit book" };

export default async function EditBook({ params }: PageProps<"/admin/books/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) notFound();
  const { supabase } = await requireAdmin();
  const [{ data, error }, { data: collections }] = await Promise.all([
    supabase
      .from("books")
      .select("*, contributors:book_contributors(*), editions:book_editions(*), images:book_images(*)")
      .eq("id", id)
      .maybeSingle(),
    supabase.from("collections").select("*").order("sort_order"),
  ]);
  if (error) throw new Error(error.message);
  if (!data) notFound();
  const b = data as Book;
  const bySort = <T extends { sort_order: number }>(a: T, z: T) => a.sort_order - z.sort_order;

  return (
    <>
      <p className="mb-2 text-xs"><Link href="/admin/books" className="link-underline">← Books</Link></p>
      <PageTitle>{b.title_en || b.title_ml}</PageTitle>
      <BookForm
        key={b.updated_at}
        collections={(collections ?? []) as Collection[]}
        initial={{
          id: b.id,
          slug: b.slug,
          title_ml: b.title_ml,
          title_en: b.title_en,
          subtitle_ml: b.subtitle_ml,
          subtitle_en: b.subtitle_en,
          description_ml: b.description_ml,
          description_en: b.description_en,
          contents: (b.contents ?? []).map((c) => ({ title_ml: c.title_ml, title_en: c.title_en ?? null })),
          language: b.language,
          binding: b.binding,
          published_year: b.published_year,
          isbn: b.isbn,
          status: b.status,
          is_published: b.is_published,
          cover_path: b.cover_path,
          collection_id: b.collection_id,
          sort_order: b.sort_order,
          contributors: [...b.contributors].sort(bySort).map(({ name_ml, name_en, role }) => ({ name_ml, name_en, role })),
          editions: [...b.editions].sort(bySort).map(({ id, label_ml, label_en, price_inr, pages, in_stock }) => ({ id, label_ml, label_en, price_inr, pages, in_stock })),
          images: [...b.images].sort(bySort).map(({ path, alt }) => ({ path, alt })),
        }}
      />
    </>
  );
}
