"use client";
import { useActionState, useRef, useState } from "react";
import { submitReview, type ReviewState } from "@/app/actions/reviews";
import { getDictionary } from "@/i18n/dictionaries";
import { IconStar } from "@/components/icons";
import type { Locale } from "@/lib/types";

/** The review form, set like a printed form: a star picker that names the rating, ruled fields, ruled paper to write on. */
export function ReviewForm({ bookId, locale }: { bookId: string; locale: Locale }) {
  const t = getDictionary(locale);
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, { status: "idle" });
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  // Set when the reader first focuses the form; the server rejects reviews sent implausibly fast.
  const startedAt = useRef<HTMLInputElement>(null);
  const shown = hover || rating;

  if (state.status === "ok") {
    return (
      <div className="border border-line bg-paper px-6 py-14 text-center text-ink" role="status">
        <span className="foil-rule mx-auto mb-6" aria-hidden />
        <p className="mx-auto max-w-md font-display text-xl leading-relaxed text-forest">{t.reviews.thanks}</p>
      </div>
    );
  }

  const label = "mb-1.5 block text-sm";
  const optional = <span className="text-muted"> · {t.reviews.optional}</span>;

  return (
    <form
      action={action}
      aria-busy={pending}
      className="grid border border-line bg-white text-left text-ink lg:grid-cols-[20rem_minmax(0,1fr)]"
      onFocusCapture={() => {
        if (startedAt.current && !startedAt.current.value) startedAt.current.value = String(Date.now());
      }}
    >
      <input type="hidden" name="bookId" value={bookId} />
      <input type="hidden" name="rating" value={rating} />
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      {/* The side panel: what this is, how it is handled, and the rating. */}
      <div className="border-line bg-paper px-6 py-8 sm:px-10 sm:py-10 max-lg:border-b lg:border-r">
        <h3 className="font-display text-[1.75rem] leading-snug">{t.reviews.write}</h3>
        <span className="foil-rule my-5 w-12" aria-hidden />
        <p className="text-muted">{t.reviews.invite}</p>
        <p className="mt-3 text-sm text-muted">{t.reviews.moderated}</p>

        <fieldset className="mt-8">
          <legend className="mb-1 text-sm">{t.reviews.rating}</legend>
          <div className="-ml-2 flex text-gold" role="radiogroup" aria-label={t.reviews.rating} onMouseLeave={() => setHover(0)}>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                type="button"
                role="radio"
                aria-checked={rating === n}
                aria-label={`${n} / 5 · ${t.reviews.ratingWords[n - 1]}`}
                tabIndex={rating === n ? 0 : -1}
                onClick={() => setRating(n)}
                onMouseEnter={() => setHover(n)}
                onKeyDown={(e) => {
                  if (e.key === "ArrowRight" || e.key === "ArrowUp") { e.preventDefault(); setRating(Math.min(5, rating + 1)); }
                  if (e.key === "ArrowLeft" || e.key === "ArrowDown") { e.preventDefault(); setRating(Math.max(1, rating - 1)); }
                }}
                className="grid size-11 place-items-center"
              >
                <IconStar width={26} height={26} filled={n <= shown} />
              </button>
            ))}
          </div>
          <p className="font-display text-gold-text" aria-hidden>{t.reviews.ratingWords[shown - 1]}</p>
        </fieldset>
      </div>

      <div className="grid content-start gap-x-6 gap-y-5 px-6 py-8 sm:grid-cols-2 sm:px-10 sm:py-10">
        <label className="block">
          <span className={label}>{t.reviews.name}</span>
          <input name="name" required maxLength={80} autoComplete="name" className="field" />
        </label>
        <label className="block">
          <span className={label}>{t.reviews.town}{optional}</span>
          <input name="town" maxLength={80} autoComplete="address-level2" className="field" />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>{t.reviews.role}{optional}</span>
          <input name="role" maxLength={80} className="field" />
        </label>
        <label className="block sm:col-span-2">
          <span className={label}>{t.reviews.body}</span>
          <textarea name="body" required minLength={3} maxLength={2000} rows={6} className="field resize-y leading-relaxed" />
        </label>
        <div className="flex flex-col gap-3 sm:col-span-2 sm:flex-row sm:items-center sm:justify-end">
          {state.status === "error" && (
            <p className="text-danger sm:mr-auto" role="alert">{state.message === "rate-limited" ? t.reviews.tooMany : t.reviews.error}</p>
          )}
          <button type="submit" disabled={pending} className="btn btn-primary shrink-0 px-10">
            {t.reviews.submit}
          </button>
        </div>
      </div>
    </form>
  );
}
