import { getReviews } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import { IconStar } from "@/components/icons";
import { ReviewForm } from "./review-form";
import type { Locale } from "@/lib/types";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5 text-gold-text" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <IconStar key={n} width={18} height={18} filled={n <= Math.round(value)} />
      ))}
    </span>
  );
}

/** Rating summary, approved reviews and the review form. */
export async function ReviewsSection({ bookId, locale }: { bookId: string; locale: Locale }) {
  const t = getDictionary(locale);
  const { reviews, summary } = await getReviews(bookId);
  const max = Math.max(1, ...summary.stars);

  return (
    <section className="bg-panel" aria-labelledby="reviews-title">
      <div className="container-page grid gap-x-20 gap-y-12 py-20 lg:grid-cols-[minmax(0,1fr)_minmax(0,2fr)]">
        <div>
          <h2 id="reviews-title" className="section-title">{t.reviews.title}</h2>
          {summary.review_count > 0 && (
            <>
              <p className="mt-5 text-5xl leading-none tabular-nums">{summary.average.toFixed(1)}</p>
              <Stars value={summary.average} />
              <p className="mt-1 text-muted">{t.reviews.count(summary.review_count)}</p>
              <ul className="mt-6 max-w-xs space-y-2">
                {[5, 4, 3, 2, 1].map((n) => (
                  <li key={n} className="flex items-center gap-3 text-sm">
                    <span className="w-2">{n}</span>
                    <span className="h-1.5 flex-1 bg-white">
                      <span className="block h-full bg-gold" style={{ width: `${(summary.stars[n - 1] / max) * 100}%` }} />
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
            <p className="text-lg">{t.reviews.none}</p>
          ) : (
            <ul className="space-y-9">
              {reviews.map((r) => (
                <li key={r.id}>
                  <div className="flex flex-wrap items-baseline justify-between gap-2">
                    <p className="text-lg">
                      <span className="font-bold">{r.name}</span>
                      {(r.role || r.town) && <span className="text-base text-muted">, {[r.role, r.town].filter(Boolean).join(", ")}</span>}
                    </p>
                    <p className="text-sm text-muted">{formatDate(r.created_at, locale)}</p>
                  </div>
                  <Stars value={r.rating} />
                  <p className="mt-2 max-w-prose whitespace-pre-line">{r.body}</p>
                </li>
              ))}
            </ul>
          )}
          <div className="mt-14">
            <h3 className="mb-6 text-2xl">{t.reviews.write}</h3>
            <ReviewForm bookId={bookId} locale={locale} />
          </div>
        </div>
      </div>
    </section>
  );
}
