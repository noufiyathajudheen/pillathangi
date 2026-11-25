import { getReviews } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import { IconStar } from "@/components/icons";
import { ReviewForm } from "./review-form";
import type { Locale } from "@/lib/types";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex text-ink" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <IconStar key={n} width={12} height={12} filled={n <= Math.round(value)} />
      ))}
    </span>
  );
}

/** Rating summary, approved reviews and the review form (proposal slide 8). */
export async function ReviewsSection({ bookId, locale }: { bookId: string; locale: Locale }) {
  const t = getDictionary(locale);
  const { reviews, summary } = await getReviews(bookId);
  const max = Math.max(1, ...summary.stars);

  return (
    <section className="bg-panel" aria-labelledby="reviews-title">
      <div className="container-page grid gap-12 py-16 md:grid-cols-[240px_1fr]">
        <div>
          <h2 id="reviews-title" className="font-serif text-3xl">{t.reviews.title}</h2>
          {summary.review_count > 0 && (
            <>
              <p className="mt-4 font-serif text-6xl">{summary.average.toFixed(1)}</p>
              <Stars value={summary.average} />
              <p className="mt-1 text-xs text-muted">{t.reviews.count(summary.review_count)}</p>
              <ul className="mt-5 space-y-1.5">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-2 text-xs text-muted">
                    <span className="w-2">{n}</span>
                    <span className="h-0.5 flex-1 bg-line">
                      <span className="block h-full bg-ink" style={{ width: `${(summary.stars[n - 1] / max) * 100}%` }} />
                    </span>
                    <span className="w-4 text-right tabular-nums">{summary.stars[n - 1]}</span>
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        <div>
          {reviews.length === 0 ? (
            <p className="border-t border-line pt-5 text-muted">{t.reviews.none}</p>
          ) : (
            <ul className="divide-y divide-line border-t border-line">
              {reviews.map((r) => (
                <li key={r.id} className="py-5">
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-sm">
                      <span className="font-medium">{r.name}</span>
                      {(r.role || r.town) && <span className="text-xs text-muted">, {[r.role, r.town].filter(Boolean).join(", ")}</span>}
                    </p>
                    <p className="text-xs text-muted">{formatDate(r.created_at, locale)}</p>
                  </div>
                  <Stars value={r.rating} />
                  <p className="mt-2 text-sm leading-relaxed whitespace-pre-line">{r.body}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-10 border-t border-line pt-6">
            <h3 className="mb-5 font-serif text-2xl">{t.reviews.write}</h3>
            <ReviewForm bookId={bookId} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
