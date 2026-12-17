import { getReviews } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import { IconChevron, IconStar } from "@/components/icons";
import { ReviewForm } from "./review-form";
import { ReviewCarousel, type CarouselReview } from "./review-carousel";
import type { Locale } from "@/lib/types";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5 text-accent" aria-label={`${value} / 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <IconStar key={n} width={18} height={18} filled={n <= Math.round(value)} />
      ))}
    </span>
  );
}

/** The readers' voice on the white page: a slim summary, one quotation at a time, the form folded below. */
export async function ReviewsSection({ bookId, locale }: { bookId: string; locale: Locale }) {
  const t = getDictionary(locale);
  const { reviews, summary } = await getReviews(bookId);
  const items: CarouselReview[] = reviews.map((r) => ({
    id: r.id,
    name: r.name,
    meta: [r.role, r.town].filter(Boolean).join(", ") || null,
    date: formatDate(r.created_at, locale),
    rating: r.rating,
    body: r.body,
  }));

  return (
    <section className="container-page pt-[var(--section-gap-s)]" aria-labelledby="reviews-title">
      <div>
        <div className="flex flex-wrap items-end justify-between gap-x-8 gap-y-3 border-b border-rule pb-6">
          <h2 id="reviews-title" className="section-title">{t.reviews.title}</h2>
          {summary.review_count > 0 && (
            <p className="flex flex-wrap items-center gap-x-4 gap-y-1 text-muted">
              <span className="agate text-3xl leading-none text-ink">{summary.average.toFixed(1)}</span>
              <Stars value={summary.average} />
              <span>{t.reviews.count(summary.review_count)}</span>
            </p>
          )}
        </div>

        <div className="mt-12">
          {items.length === 0 ? (
            <p className="max-w-md text-xl leading-relaxed text-muted">{t.reviews.none}</p>
          ) : (
            <ReviewCarousel
              reviews={items}
              labels={{ prev: t.reviews.prev, next: t.reviews.next, region: t.reviews.title, of: items.map((_, i) => t.reviews.of(i + 1, items.length)) }}
            />
          )}
        </div>

        <details className="mt-12">
          <summary className="btn btn-outline flex w-fit gap-3 px-8">
            {t.reviews.write}
            <IconChevron className="size-5" />
          </summary>
          <div className="mt-8">
            <ReviewForm bookId={bookId} locale={locale} />
          </div>
        </details>
      </div>
    </section>
  );
}
