# Design: Pillathaangi Pothakam

The locked system. Every Hallmark run reads this first and pages share it. Change it on purpose; the file is the rule.
It replaces the earlier "Folio Edition" system (deep-green showrooms, gold foil), retired in December 2026.

## System
- Genre: editorial
- Shape of the first page: Catalogue, with a Counter hero (the book of the month offered as a printed listing)
- Theme: Newsprint, adjusted: lighter paper, the press green in place of brick, Malayalam faces added
- Axes: light/slab-serif/cool · posture: restrained

## Tokens
`src/app/tokens.css` is the source of truth (a Tailwind `@theme` block, so every token is a utility: `bg-paper-2`, `text-muted`, `border-rule`). The roles:
```css
:root {
  --color-paper: oklch(97.5% 0.006 100);  --color-paper-2: oklch(94.5% 0.009 100);  --color-paper-3: oklch(91% 0.012 100);
  --color-ink: oklch(20% 0.014 170);  --color-ink-2: oklch(31% 0.014 170);  --color-muted: oklch(45% 0.014 170);
  --color-rule: oklch(84% 0.012 140);  --color-rule-2: oklch(31% 0.014 170);  --color-field: oklch(56% 0.014 170);
  --color-accent: oklch(43% 0.075 172);  --color-accent-2: oklch(35% 0.065 172);  --color-accent-ink: oklch(98% 0.006 100);
  --color-focus: oklch(47% 0.12 172);
  --color-bind-siddha: oklch(43% 0.075 172);  --color-bind-varma: oklch(38% 0.11 12);  --color-bind-kalari: oklch(36% 0.08 262);
  --font-display: Zilla Slab 700, then Noto Serif Malayalam;  --font-body: Spectral 400/500, then Noto Serif Malayalam;
  --font-outlier: Libre Franklin 500 (prices and counts only, via the `agate` utility);
  --radius-card: 0;  --radius-pill: 0;  --rule-hair: 1px;  --shadow-card: none;
}
```
The spacing scale, the type scale, the easings and the durations are the scaffold's and live in `tokens.css`. `base.css` holds the base rules; `globals.css` holds the utilities (`btn*`, `field`, `tab`, `link`, `rule-double`, `rule-hair`, `agate`, `page-title`, `section-title`) and the house cover.

## Rules
- Paper and ink carry the page. The press green is a signal: the primary button, links, focus, the cart count. Never a background field.
- Malayalam leads. The Latin faces carry no Malayalam, so every Malayalam character falls through to Noto Serif Malayalam; `:lang(ml)` loosens line height and steps the small sizes up.
- Structure comes from rules, never boxes: hairlines between rows, a double rule under the header and every page head, a 2px ink bar over a closing panel. Square corners, no shadows.
- A collection's binding colour appears only on its covers (band, rule, imprint) and on its page's double rule.
- House covers are title pages: paper, the binding band, the collection, the title in the book serif, a double rule, the author, the imprint. An uploaded cover photo replaces the whole thing.
- Section heads sit left with their "see all" link at the right edge, a hairline under both. Inner pages open on a Banner head: title left, its one line right, a double rule beneath.
- Prices, counts and page numbers are set in the listings face (`agate`), tabular.
- The admin takes the same tokens and controls on a light sidebar (`paper-2`); no green surfaces.

## Controls
- Primary: press green fill, paper text, Zilla Slab 700 · square · 48px (`btn btn-primary`)
- Strong secondary: ink fill (`btn-ink`) for "Browse the books"
- Quiet: ruled top and bottom in ink, no fill (`btn-outline`); boxed for toolbars and the admin (`btn-box`)
- Fields: square, 1px `field` border, 48px, a 2px focus ring in `focus`

## Motion
- Character: still. State only: colour steps on hover, a 1px press, a 4px lift on a cover in a link, the cart drawer's slide. Nothing reveals on scroll; reduced motion ends everything at once.

## Exports
`src/app/tokens.css` in this project, already in Tailwind v4 `@theme` form. DTCG or shadcn blocks are added here on request.
