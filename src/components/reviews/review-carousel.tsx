"use client";
import { useState, type KeyboardEvent } from "react";
import { IconArrow, IconBack, IconStar } from "@/components/icons";

export type CarouselReview = {
  id: string;
  name: string;
  meta: string | null;
  date: string;
  rating: number;
  body: string;
};

type Labels = { prev: string; next: string; of: string[]; region: string };

/** One review at a time, set as a printed quotation. */
export function ReviewCarousel({ reviews, labels }: { reviews: CarouselReview[]; labels: Labels }) {
  const [i, setI] = useState(0);
  const n = reviews.length;
  const go = (d: number) => setI((x) => (x + d + n) % n);
  const r = reviews[i];

  const onKey = (e: KeyboardEvent) => {
    if (n < 2) return;
    if (e.key === "ArrowRight") go(1);
    if (e.key === "ArrowLeft") go(-1);
  };

  return (
    <div role="region" aria-roledescription="carousel" aria-label={labels.region} onKeyDown={onKey} className="mx-auto max-w-3xl text-center">
      <figure
        key={r.id}
        aria-live="polite"
        aria-roledescription="slide"
        aria-label={labels.of[i]}
        className="motion-safe:animate-[quote-in_600ms_var(--ease-weave)_both]"
      >
        <span className="inline-flex gap-1 text-gold" aria-label={`${r.rating} / 5`}>
          {[1, 2, 3, 4, 5].map((s) => (
            <IconStar key={s} width={18} height={18} filled={s <= r.rating} />
          ))}
        </span>
        <blockquote className="mt-7 font-display text-[clamp(1.375rem,2.6vw,2rem)] leading-[1.7] font-light whitespace-pre-line">
          <span aria-hidden className="text-gold">“</span>
          {r.body}
          <span aria-hidden className="text-gold">”</span>
        </blockquote>
        <figcaption className="mt-8">
          <span className="font-display text-lg text-gold-text">{r.name}</span>
          {r.meta && <span className="text-muted">, {r.meta}</span>}
          <span className="mt-1 block text-sm text-muted">{r.date}</span>
        </figcaption>
      </figure>

      {n > 1 && (
        <div className="mt-10 flex items-center justify-center gap-6">
          <button type="button" onClick={() => go(-1)} aria-label={labels.prev} className="grid size-11 place-items-center border border-forest text-forest transition-colors hover:bg-forest hover:text-white">
            <IconBack />
          </button>
          <span className="min-w-16 pt-1 text-sm text-muted tabular-nums" aria-hidden>{labels.of[i]}</span>
          <button type="button" onClick={() => go(1)} aria-label={labels.next} className="grid size-11 place-items-center border border-forest text-forest transition-colors hover:bg-forest hover:text-white">
            <IconArrow />
          </button>
        </div>
      )}
    </div>
  );
}
