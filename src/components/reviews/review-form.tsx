"use client";
import { useActionState, useRef, useState } from "react";
import { submitReview, type ReviewState } from "@/app/actions/reviews";
import { getDictionary } from "@/i18n/dictionaries";
import { IconStar } from "@/components/icons";
import type { Locale } from "@/lib/types";

export function ReviewForm({ bookId, locale }: { bookId: string; locale: Locale }) {
  const t = getDictionary(locale);
  const [state, action, pending] = useActionState<ReviewState, FormData>(submitReview, { status: "idle" });
  const [rating, setRating] = useState(5);
  // Set when the reader first focuses the form; the server rejects reviews sent implausibly fast.
  const startedAt = useRef<HTMLInputElement>(null);

  if (state.status === "ok") {
    return <p className="bg-white px-5 pt-5 pb-4 text-lg text-forest">{t.reviews.thanks}</p>;
  }

  return (
    <form
      action={action}
      className="grid gap-5 sm:grid-cols-2"
      onFocusCapture={() => {
        if (startedAt.current && !startedAt.current.value) startedAt.current.value = String(Date.now());
      }}
    >
      <input type="hidden" name="bookId" value={bookId} />
      <input type="hidden" name="rating" value={rating} />
      <input ref={startedAt} type="hidden" name="startedAt" defaultValue="" />
      {/* Honeypot */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden />

      <fieldset className="sm:col-span-2">
        <legend className="mb-1">{t.reviews.rating}</legend>
        <div className="flex text-gold-text">
          {[1, 2, 3, 4, 5].map((n) => (
            <button key={n} type="button" onClick={() => setRating(n)} aria-label={`${t.reviews.rating}: ${n} / 5`} aria-pressed={rating === n} className="grid size-11 place-items-center first:-ml-2">
              <IconStar width={26} height={26} filled={n <= rating} />
            </button>
          ))}
        </div>
      </fieldset>
      <label className="block">
        <span className="mb-1 block">{t.reviews.name}</span>
        <input name="name" required maxLength={80} className="field" />
      </label>
      <label className="block">
        <span className="mb-1 block">{t.reviews.town}</span>
        <input name="town" maxLength={80} className="field" />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1 block">{t.reviews.role}</span>
        <input name="role" maxLength={80} className="field" />
      </label>
      <label className="block sm:col-span-2">
        <span className="mb-1 block">{t.reviews.body}</span>
        <textarea name="body" required minLength={3} maxLength={2000} rows={4} className="field" />
      </label>
      <div className="flex items-center gap-4 sm:col-span-2">
        <button type="submit" disabled={pending} className="btn btn-primary">
          {t.reviews.submit}
        </button>
        {state.status === "error" && (
          <p className="text-danger">{state.message === "rate-limited" ? t.reviews.tooMany : t.reviews.error}</p>
        )}
      </div>
    </form>
  );
}
