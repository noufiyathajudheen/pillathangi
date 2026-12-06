import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { deleteReview, setReviewStatus } from "@/app/admin/actions";
import { formatDate } from "@/lib/format";
import { IconStar } from "@/components/icons";
import { Badge, PageTitle } from "@/components/admin/ui";
import { ConfirmButton } from "@/components/admin/confirm-button";

export const metadata = { title: "Reviews" };

const TABS = [
  { id: "pending", label: "Waiting" },
  { id: "approved", label: "Approved" },
  { id: "hidden", label: "Hidden" },
] as const;

type Row = {
  id: string;
  name: string;
  town: string | null;
  role: string | null;
  rating: number;
  body: string;
  status: "pending" | "approved" | "hidden";
  created_at: string;
  book: { title_ml: string; title_en: string | null; slug: string } | null;
};

export default async function AdminReviews({ searchParams }: PageProps<"/admin/reviews">) {
  const sp = await searchParams;
  const status = TABS.some((t) => t.id === sp.status) ? (sp.status as Row["status"]) : "pending";
  const { supabase } = await requireAdmin();
  const { data, error } = await supabase
    .from("reviews")
    .select("id, name, town, role, rating, body, status, created_at, book:books(title_ml, title_en, slug)")
    .eq("status", status)
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(error.message);
  const rows = data as unknown as Row[];

  return (
    <>
      <PageTitle>Reviews</PageTitle>
      <div className="mb-6 flex gap-8 border-b border-line">
        {TABS.map((t) => (
          <Link
            key={t.id}
            href={`/admin/reviews?status=${t.id}`}
            className={`-mb-px flex min-h-11 items-center border-b-[3px] pt-1 ${status === t.id ? "border-gold text-forest" : "border-transparent text-muted hover:text-ink"}`}
          >
            {t.label}
          </Link>
        ))}
      </div>
      {rows.length === 0 ? (
        <p className="text-muted">Nothing here.</p>
      ) : (
        <ul className="space-y-3">
          {rows.map((r) => (
            <li key={r.id} className="border border-line bg-white p-5">
              <div className="flex flex-wrap items-baseline justify-between gap-2">
                <p>
                  <span className="font-bold">{r.name}</span>
                  {(r.role || r.town) && <span className="text-muted">, {[r.role, r.town].filter(Boolean).join(", ")}</span>}
                  <span className="ml-3 inline-flex gap-0.5 text-gold-text" aria-label={`${r.rating} / 5`}>
                    {[1, 2, 3, 4, 5].map((n) => <IconStar key={n} filled={n <= r.rating} />)}
                  </span>
                </p>
                <p className="text-sm text-muted">{formatDate(r.created_at, "en")}</p>
              </div>
              {r.book && (
                <p className="mt-1 text-sm text-muted">
                  on <Link href={`/ml/books/${r.book.slug}`} target="_blank" className="link-underline">{r.book.title_en || r.book.title_ml}</Link>
                </p>
              )}
              <p className="mt-2 max-w-prose whitespace-pre-line">{r.body}</p>
              <div className="mt-3 flex flex-wrap items-center gap-2">
                <Badge tone={r.status === "approved" ? "green" : r.status === "pending" ? "amber" : "muted"}>{r.status}</Badge>
                {r.status !== "approved" && (
                  <form action={setReviewStatus.bind(null, r.id, "approved")}>
                    <button className="btn btn-primary btn-sm">Approve</button>
                  </form>
                )}
                {r.status !== "hidden" && (
                  <form action={setReviewStatus.bind(null, r.id, "hidden")}>
                    <button className="btn btn-outline btn-sm">Hide</button>
                  </form>
                )}
                <form action={deleteReview.bind(null, r.id)}>
                  <ConfirmButton message="Delete this review permanently? This cannot be undone." className="min-h-9 px-2 text-sm text-danger link-underline">
                    Delete
                  </ConfirmButton>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
