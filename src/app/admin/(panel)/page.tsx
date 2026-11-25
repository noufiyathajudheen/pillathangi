import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { PageTitle } from "@/components/admin/ui";

export const metadata = { title: "Dashboard" };

export default async function Dashboard() {
  const { supabase } = await requireAdmin();
  const nowIso = new Date().toISOString();
  const [books, drafts, pending, upcoming] = await Promise.all([
    supabase.from("books").select("id", { count: "exact", head: true }).eq("is_published", true),
    supabase.from("books").select("id", { count: "exact", head: true }).eq("is_published", false),
    supabase.from("reviews").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("events").select("id, slug, title_ml, title_en, starts_at").gte("starts_at", nowIso).order("starts_at").limit(3),
  ]);

  const stats = [
    { label: "Books on the site", value: books.count ?? 0, href: "/admin/books" },
    { label: "Hidden / drafts", value: drafts.count ?? 0, href: "/admin/books" },
    { label: "Reviews waiting", value: pending.count ?? 0, href: "/admin/reviews" },
  ];

  return (
    <>
      <PageTitle
        actions={
          <div className="flex gap-2">
            <Link href="/admin/books/new" className="btn btn-primary">Add a book</Link>
            <Link href="/admin/events/new" className="btn btn-outline">Add an event</Link>
          </div>
        }
      >
        Dashboard
      </PageTitle>
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Link key={s.label} href={s.href} className="border border-line bg-white p-5 hover:border-forest">
            <p className="font-serif text-5xl">{s.value}</p>
            <p className="mt-1 text-sm text-muted">{s.label}</p>
          </Link>
        ))}
      </div>
      <h2 className="mt-10 mb-3 font-medium">Upcoming events</h2>
      {(upcoming.data ?? []).length === 0 ? (
        <p className="text-sm text-muted">None scheduled.</p>
      ) : (
        <ul className="divide-y divide-line border border-line bg-white">
          {upcoming.data!.map((e) => (
            <li key={e.id}>
              <Link href={`/admin/events/${e.id}`} className="flex justify-between px-4 py-3 text-sm hover:bg-panel">
                <span>{e.title_en || e.title_ml}</span>
                <span className="text-muted">{formatDate(e.starts_at, "en")}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
