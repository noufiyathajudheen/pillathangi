import { getReviews } from "@/lib/data";
import { formatDate } from "@/lib/format";
import { getDictionary } from "@/i18n/dictionaries";
import { IconChevron, IconStar } from "@/components/icons";
import { ReviewForm } from "./review-form";
import { ReviewCarousel, type CarouselReview } from "./review-carousel";
import type { Locale } from "@/lib/types";

function Stars({ value }: { value: number }) {
  return (
    <span className="inline-flex gap-0.5 text-gold" aria-label={`${value} / 5`}>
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
    <section className="border-t border-line" aria-labelledby="reviews-title">
      <div className="container-page py-20 lg:py-28">
        <div className="flex flex-col items-center text-center">
          <h2 id="reviews-title" className="section-title">{t.reviews.title}</h2>
          <span className="foil-rule mt-5" aria-hidden />
          {summary.review_count > 0 && (
            <p className="mt-6 flex flex-wrap items-center justify-center gap-x-4 gap-y-1 text-muted">
              <span className="font-display text-3xl leading-none text-ink tabular-nums">{summary.average.toFixed(1)}</span>
              <Stars value={summary.average} />
              <span aria-hidden>·</span>
              <span>{t.reviews.count(summary.review_count)}</span>
            </p>
          )}
        </div>

        <div className="mt-14">
          {items.length === 0 ? (
            <p className="mx-auto max-w-md text-center font-display text-xl leading-relaxed font-light text-muted">{t.reviews.none}</p>
          ) : (
            <ReviewCarousel
              reviews={items}
              labels={{ prev: t.reviews.prev, next: t.reviews.next, region: t.reviews.title, of: items.map((_, i) => t.reviews.of(i + 1, items.length)) }}
            />
          )}
        </div>

        <details className="mx-auto mt-14 max-w-5xl">
          <summary className="btn btn-outline mx-auto flex w-fit gap-3 px-8">
            {t.reviews.write}
            <IconChevron className="size-5 text-gold-text" />
          </summary>
          <div className="mt-8">
            <ReviewForm bookId={bookId} locale={locale} />
          </div>
        </details>
      </div>
    </section>
  );
}
