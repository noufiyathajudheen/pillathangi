/**
 * Each collection is bound in one colour. It appears only on that collection's covers
 * and on its marker rule; everything else on the page stays ink and paper.
 */
export type Kara = { solid: string; tint: string };

const KARA: Record<string, Kara> = {
  "siddha-medicine": { solid: "var(--color-bind-siddha)", tint: "var(--color-accent-tint)" },
  "varma-therapy": { solid: "var(--color-bind-varma)", tint: "var(--color-paper-2)" },
  "kalariyavirai-series": { solid: "var(--color-bind-kalari)", tint: "var(--color-paper-2)" },
};

/** Collections added later in the admin fall back to the press green. */
export const kara = (slug: string | null | undefined): Kara => KARA[slug ?? ""] ?? KARA["siddha-medicine"];
