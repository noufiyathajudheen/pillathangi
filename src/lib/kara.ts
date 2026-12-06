/** Each collection owns one border colour ("kara") across covers, rows and pages. */
export type Kara = { solid: string; tint: string };

const KARA: Record<string, Kara> = {
  "siddha-medicine": { solid: "var(--color-forest)", tint: "var(--color-forest-tint)" },
  "varma-therapy": { solid: "var(--color-maroon)", tint: "var(--color-maroon-tint)" },
  "kalariyavirai-series": { solid: "var(--color-indigo)", tint: "var(--color-indigo-tint)" },
};

/** Collections added later in the admin fall back to green. */
export const kara = (slug: string | null | undefined): Kara => KARA[slug ?? ""] ?? KARA["siddha-medicine"];
