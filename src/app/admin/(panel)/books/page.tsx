import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatPrice } from "@/lib/format";
import { Badge, PageTitle } from "@/components/admin/ui";
import { BookCover } from "@/components/book/book-cover";
import type { Book } from "@/lib/types";

export const metadata = { title: "Books" };

export default async function AdminBooks() {
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("books")
    .select("*, contributors:book_contributors(*), editions:book_editions(*), collection:collections(slug,name_ml,name_en)")
    .order("sort_order");
  if (error) throw new Error(error.message);
  const books = data as Book[];

  return (
    <>
      <PageTitle actions={<Link href="/admin/books/new" className="btn btn-primary">Add a book</Link>}>Books</PageTitle>
      <div className="overflow-x-auto border border-rule bg-paper">
        <table className="w-full">
          <thead className="border-b border-rule bg-paper-2 text-left text-sm">
            <tr>
              <th className="w-16 px-4 py-2" />
              <th className="px-4 pt-3 pb-2 font-normal">Title</th>
              <th className="px-4 pt-3 pb-2 font-normal">Collection</th>
              <th className="px-4 pt-3 pb-2 font-normal">Price</th>
              <th className="px-4 pt-3 pb-2 font-normal">Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-rule">
            {books.map((b) => {
              const prices = (b.editions ?? []).map((e) => e.price_inr);
              return (
                <tr key={b.id} className="hover:bg-paper-2">
                  <td className="px-4 py-2">
                    <div className="w-10"><BookCover book={{ ...b, contributors: b.contributors ?? [] }} sizes="40px" lift={false} /></div>
                  </td>
                  <td className="px-4 py-2">
                    <Link href={`/admin/books/${b.id}`} className="text-lg decoration-accent underline-offset-4 hover:underline">{b.title_ml}</Link>
                    {b.title_en && <p className="text-sm text-muted">{b.title_en}</p>}
                  </td>
                  <td className="px-4 py-2 text-muted">{b.collection?.name_en ?? "None"}</td>
                  <td className="px-4 py-3 whitespace-nowrap tabular-nums">
                    {prices.length ? (prices.length > 1 ? `${formatPrice(Math.min(...prices))}–${formatPrice(Math.max(...prices))}` : formatPrice(prices[0])) : <Badge tone="red">No price</Badge>}
                  </td>
                  <td className="space-x-1 px-4 py-3">
                    {b.is_published ? <Badge tone="green">On site</Badge> : <Badge>Hidden</Badge>}
                    {b.status === "forthcoming" && <Badge tone="amber">Forthcoming</Badge>}
                    {b.status === "out_of_stock" && <Badge tone="red">Out of stock</Badge>}
                    {!b.cover_path && <Badge>No photo</Badge>}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </>
  );
}
