---
name: Pillathaangi Pothakam
description: A fine-press edition house; deep-green showrooms, gold-foil hairlines, white reading rooms; Malayalam first.
colors:
  forest: "#1f5f4f"
  forest-deep: "#123f34"
  forest-night: "#0d3029"
  forest-tint: "#edf4f1"
  maroon: "#7a2438"
  maroon-tint: "#f8eef0"
  indigo: "#22406f"
  indigo-tint: "#eef2f8"
  gold: "#b8892f"
  gold-light: "#d3ac5c"
  gold-hover: "#e0bd72"
  gold-text: "#7a5712"
  white: "#ffffff"
  paper: "#f5f8f6"
  panel: "#edf4f1"
  ink: "#1c2b28"
  muted: "#52635d"
  mist: "#c9dbd3"
  line: "#d9e3de"
  field-line: "#788b83"
  danger: "#a3262a"
typography:
  display:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "clamp(2.75rem,4.4vw,4.25rem)"
    fontWeight: 300
    lineHeight: 1.3
  display-compact:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "clamp(2.125rem,8.4vw,2.75rem)"
    fontWeight: 300
    lineHeight: 1.36
  page-title:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "clamp(2.5rem, 5vw, 4.25rem)"
    fontWeight: 300
    lineHeight: 1.3
  page-title-compact:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "clamp(1.75rem, 8.6vw, 2.5rem)"
    fontWeight: 300
    lineHeight: 1.3
  book-title:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "clamp(2.125rem,4vw,3.375rem)"
    fontWeight: 300
    lineHeight: 1.3
  headline:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "clamp(1.875rem, 3.2vw, 2.75rem)"
    fontWeight: 400
    lineHeight: 1.4
  feature-title:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "2rem"
    fontWeight: 400
    lineHeight: 1.35
  collection-name:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1.375
  numeral:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "3rem"
    fontWeight: 300
    lineHeight: 1
  title:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "1.25rem"
    fontWeight: 400
    lineHeight: 1.375
  wordmark:
    fontFamily: "Noto Serif Malayalam, Manjari, serif"
    fontSize: "1.625rem"
    fontWeight: 400
  price-display:
    fontFamily: "Manjari, sans-serif"
    fontSize: "2.25rem"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum"
  price-display-compact:
    fontFamily: "Manjari, sans-serif"
    fontSize: "1.75rem"
    fontWeight: 400
    lineHeight: 1
    fontFeature: "tnum"
  body:
    fontFamily: "Manjari, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.6
  body-ml:
    fontFamily: "Manjari, sans-serif"
    fontSize: "1.0625rem"
    fontWeight: 400
    lineHeight: 1.75
  article:
    fontFamily: "Manjari, sans-serif"
    fontSize: "1.125rem"
    fontWeight: 400
    lineHeight: 1.95
  label:
    fontFamily: "Manjari, sans-serif"
    fontSize: "0.9688rem"
    fontWeight: 400
    lineHeight: 1.55
  micro:
    fontFamily: "Manjari, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  none: "0px"
  round: "9999px"
spacing:
  gutter: "clamp(1.25rem, 5vw, 4.5rem)"
  hero-gap: "1.75rem"
  grid-gap: "1.5rem"
  grid-gap-wide: "3rem"
  grid-row: "3.5rem"
  field-block: "6rem"
  section: "7rem"
components:
  button-primary:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.white}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.5rem 0.5625rem"
    height: "3rem"
  button-primary-hover:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.white}"
  button-light:
    backgroundColor: "{colors.white}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.none}"
    padding: "0.75rem 2rem 0.5625rem"
    height: "3rem"
  button-light-hover:
    backgroundColor: "{colors.forest-tint}"
  button-gold:
    backgroundColor: "{colors.gold-light}"
    textColor: "{colors.forest-night}"
    rounded: "{rounded.none}"
    padding: "0.75rem 2rem 0.5625rem"
    height: "3rem"
  button-gold-hover:
    backgroundColor: "{colors.gold-hover}"
    textColor: "{colors.forest-night}"
  button-outline:
    backgroundColor: "{colors.white}"
    textColor: "{colors.forest-deep}"
    rounded: "{rounded.none}"
    padding: "0.75rem 1.5rem 0.5625rem"
    height: "3rem"
  button-outline-hover:
    backgroundColor: "{colors.panel}"
  button-small:
    padding: "0.4375rem 0.875rem 0.25rem"
    height: "2.25rem"
  field:
    backgroundColor: "{colors.white}"
    textColor: "{colors.ink}"
    rounded: "{rounded.none}"
    padding: "0.6875rem 0.875rem 0.5rem"
    height: "3rem"
  showroom:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.white}"
  masthead:
    backgroundColor: "{colors.forest-deep}"
    textColor: "{colors.mist}"
    height: "5.25rem"
  nav-link:
    textColor: "{colors.mist}"
    height: "2.75rem"
  nav-link-active:
    textColor: "{colors.gold-light}"
  foil-rule:
    backgroundColor: "{colors.gold}"
    width: "4rem"
    height: "1px"
  foil-hairline:
    backgroundColor: "{colors.gold-light}"
    width: "100%"
    height: "1px"
  tab:
    textColor: "{colors.muted}"
    height: "3rem"
  tab-active:
    textColor: "{colors.forest}"
  house-cover:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.gold-light}"
    rounded: "{rounded.none}"
    width: "100%"
  cart-count:
    backgroundColor: "{colors.gold-light}"
    textColor: "{colors.forest-night}"
    rounded: "{rounded.round}"
---

# Design System: Pillathaangi Pothakam

## Overview

**Creative North Star: "Folio Edition"**

The shop is a fine-press edition house. Every book is presented the way a collector's edition is: cloth in its collection's colour, lettered and framed in gold foil, lying on the page with a soft physical shadow. The site moves between two rooms. The showroom is a deep-green field (the masthead, the first viewport, every inner page head, the ordering steps, the footer) where type is white, secondary text is mist and every accent is foil. The reading rooms are white, with ink text, quiet hairlines and generous space.

Gold is foil, never paint. It appears as 1px hairlines, a short rule under a heading, a double frame on a cover, lettering on cloth, an underline, and one gold button on green. Each collection owns one cloth colour (its kara: forest, maroon or indigo) that follows it onto covers, rows, page fields and tints. Malayalam leads; a book serif carries titles and headings in both scripts, and Manjari carries running text and controls.

The character is composed, collected and calm: centred headings, symmetric section heads, few elements per screen, and books as the only objects with depth.

**Key Characteristics:**
- Deep-green showroom fields alternating with white reading rooms
- Gold as foil: 1px hairlines, a 4rem rule under centred headings, double cover frames
- House covers in the collection's kara with a double foil frame and centred serif lettering
- Noto Serif Malayalam for display (light 300 and regular 400), Manjari for body
- Square corners everywhere except the logo roundel and count pills
- Books are the only lifted objects: a soft cast shadow that deepens as they rise 4px on hover

## Colors

Forest greens and cool green-grey neutrals, collection cloths of maroon and indigo, finished in gold foil.

### Primary
- **Folio Green** (forest): primary buttons, active tab text, focus outlines, links on white, the Siddha medicine kara and the fallback for any collection without its own.
- **Showroom Green** (forest-deep): the showroom field behind the masthead, home first viewport, inner page heads, ordering steps, footer and the book page's cover stand; text on light and outline buttons; the cart scrim at 60%.
- **Night Green** (forest-night): the announcement strip above the masthead and the ink on gold buttons and the gold count pill.

### Secondary
- **Foil** (gold-light): the gold of the showroom. Full-width hairlines (at 70%), heading rules on green, cover frames and lettering, active nav lettering and its underline, the gold button, the cart count, column dividers on green (30% to 45%), and text selection.
- **Bright Foil** (gold-hover): the gold button's hover only.
- **Deep Foil** (gold): gold on white. The heading rule in reading rooms, link and title underlines, active tab and phone-tab edges, the selected edition's inner hem.
- **Old Gold** (gold-text): the only gold for type on white: prices, title counts, forthcoming notes, breadcrumb separators.

### Tertiary
- **Varma Maroon** (maroon): the Varma therapy kara.
- **Kalari Indigo** (indigo): the Kalariyavirai kara.
- **Kara Tints** (forest-tint, maroon-tint, indigo-tint): pale grounds matched to a collection; forest-tint is also the light button's hover.
- **Danger Red** (danger): out of stock, errors, destructive admin actions.

### Neutral
- **White** (white): the reading-room ground, the drawer, fields, light buttons, the logo roundel.
- **Paper** (paper): the home collections band and the admin ground.
- **Pale Leaf** (panel): image placeholders, quotes, cart totals, outline-button and stepper hover, the selected edition.
- **Leaf Ink** (ink): all main text on white.
- **Moss Grey** (muted): secondary lines, authors, dates, inactive tabs, placeholders.
- **Mist** (mist): secondary text, inactive nav and definition terms on the green field.
- **Hairline** (line): dividers, tab rails, column rules between collections.
- **Field Line** (field-line): input and quantity-stepper borders. A literal in the build, not yet a custom property.

### Named Rules
**The Foil Rule.** Gold is a 1px line, a frame, lettering or one button on green. It is never a band, slab or background field.

**The Two Golds Rule.** On green, gold is gold-light. On white, lines use gold and type uses gold-text. Gold-light never sets type on white.

**The Kara Rule.** A collection has one colour and it follows the collection everywhere: its name, its row border, its covers, its page field and its tint. Foil still frames the covers.

## Typography

**Display Font:** Noto Serif Malayalam (with Manjari, serif), weights 300, 400, 500
**Body Font:** Manjari (with sans-serif), weights 400, 700

**Character:** A book serif with traditional Malayalam orthography gives titles the voice of a printed edition; Manjari's rounded, even stroke keeps running text and controls soft and legible. Both carry matching Latin, so the two languages share one voice per role.

### Hierarchy
- **Display** (300, clamp(2.75rem,4.4vw,4.25rem), 1.3): the home headline from 1024px, broken into two lines at the comma. Below 1024px, display-compact: clamp(2.125rem,8.4vw,2.75rem) at 1.36.
- **Page title** (300, clamp(2.5rem, 5vw, 4.25rem), 1.3): centred inner-page titles in the showroom head. Below 768px, clamp(1.75rem, 8.6vw, 2.5rem).
- **Book title** (300, clamp(2.125rem,4vw,3.375rem), 1.3): the title on a book's own page.
- **Headline** (400, clamp(1.875rem, 3.2vw, 2.75rem), 1.4): centred section heads and collection rows.
- **Feature title** (400, 2rem, 1.35): the book of the month's title beside its cover from 1024px; 1.75rem from 640px, 1.0625rem below so the closing number stays with its word.
- **Collection name** (400, 1.75rem, 1.375): the three collection names on the home page, lettered in their kara.
- **Numeral** (300, 3rem, 1): ordering step numbers, in foil.
- **Title** (400, 1.25rem, 1.375): book card titles (1.125rem below 640px); step titles run 1.5rem.
- **Wordmark** (400, 1.625rem from 1024px, 1.25rem below): the serif name beside the logo roundel.
- **Price display** (Manjari 400, 2.25rem, 1, tabular): the book of the month's price; 1.75rem below 640px. Book pages set prices at 3rem.
- **Body** (Manjari 400, 1.0625rem, 1.6; 1.75 on Malayalam pages): reading text; intros run 1.125rem to 1.25rem at 1.8.
- **Article** (Manjari 400, 1.125rem from 768px, 1.95): journal posts.
- **Label** (0.9688rem, 1.55) and **Micro** (0.875rem, 1.5): secondary lines, counts, small notes.

Prices, counts, page numbers and phone numbers use tabular figures.

### Named Rules
**The Two Faces Rule.** The serif sets titles, headings, the wordmark, numerals and cover lettering; Manjari sets everything read or pressed. Display weight is light (300) for the largest titles and regular (400) below; headings are never bold.

**The Seated Line Rule.** Manjari rides high in its line box. Labels in rows, tabs and links take 4px of top padding, and buttons and fields carry more padding above than below, so text sits optically centred.

## Layout

A centred container up to 90rem wide with a fluid gutter (clamp(1.25rem, 5vw, 4.5rem)). Showroom fields run full width; their contents keep to the gutter. Section heads are centred: the headline, a 4rem foil rule 1.25rem below, then an optional forest "see all" link with a sliding arrow.

The home first viewport is a three-column grid from 1280px (1fr, up to 20rem, 1fr, so the cover sits on the page axis; column gap clamp(2.5rem, 4.5vw, 4rem)): headline over intro and actions at left, the featured cover centred, its particulars at right behind a foil hairline at 45%. It holds at least min(48rem, 100svh - 7.5rem). Below 1280px it stacks headline, a cover-beside-details row (9.5rem cover, 11rem from 640px, 15rem from 1024px), then copy. Home collections and ordering steps go three-across from 1024px and stack centred below; the book page goes two-column from 1024px; the footer sets the logo beside its links from 1024px.

Sections stand 7rem apart on white; showroom and paper bands pad 6rem. Book grids run two columns, four from 1024px (three on collection pages from 640px), with 1.5rem column gaps growing to 3rem and 3.5rem rows. Three-up rows (collections, steps) divide with vertical hairlines rather than boxes. The book page pairs a sticky showroom cover stand with details at 5:7.

Breakpoints are 640, 768, 1024 and 1280px. From 1024px the masthead sticks; below it, secondary links sit in a swipeable row and a fixed four-item white tab bar holds the bottom edge. Navigation and buttons are at least 44px tall.

## Elevation & Depth

Depth is reserved for books. Surfaces, cards and buttons are flat; the showroom and reading rooms separate by colour, not shadow. A book cover lies on the page with a soft, green-tinted cast shadow and rises 4px with a deeper shadow on hover or focus, while its inner foil frame brightens.

### Shadow Vocabulary
- **Book at rest** (`box-shadow: 0 22px 34px -18px rgb(9 32 27 / 0.55), 0 4px 10px -2px rgb(9 32 27 / 0.18)`): every cover larger than a thumbnail.
- **Book lifted** (`box-shadow: 0 30px 40px -18px rgb(9 32 27 / 0.6), 0 6px 14px -2px rgb(9 32 27 / 0.2)`): with translateY(-4px), on hover or focus of the cover's link, over 450ms.
- **Inner hem** (`box-shadow: inset 0 -3px 0 var(--color-gold)`): the selected edition and the active admin link. An edge, not a lift.
- **Cart drawer** (Tailwind shadow-xl): the one overlay off the page plane, only while open, over a forest-deep scrim at 60%.

### Named Rules
**The Only Objects Rule.** Books are the only things that cast shadows. Thumbnails turn the lift off.

## Shapes

Corners are square (0) on buttons, fields, panels, covers, images and the cover stand. The round forms are the white logo roundel (2.75rem in the masthead, 3.125rem from 1024px; 14rem to 16rem in the footer) and the cart count pills. Book covers are 2:3.

Lines are 1px: the full-width foil hairline under the masthead and over the copyright, the 4rem heading rule, column dividers, and the collection kara (1px line, 3px gap, 2px band in the collection colour) that closes event and collection rows.

Icons are 1.6-stroke line drawings on a 24-unit grid with round caps and joins, 18px to 22px. The WhatsApp mark is solid.

## Components

### Buttons
Cut cloth: square, flat, at least 3rem tall, 1.0625rem text, 200ms colour transitions.
- **Primary:** white on forest, padding 0.75rem 1.5rem 0.5625rem. Hover forest-deep.
- **Light:** white with forest-deep text, the Browse action on green (2rem side padding). Hover forest-tint.
- **Gold:** gold-light with forest-night text (6.1:1), the one foil action on green: Add to cart for the book of the month. Hover gold-hover. Full width below 640px.
- **Outline:** white with a 1px forest border and forest-deep text. Hover panel.
- **Small:** 2.25rem tall. **Disabled:** half opacity.
- **Focus:** a 2px forest outline offset 3px; white on green fields.

### Links
Inline links carry a 1px gold underline 5px below the text, 2px on hover; on green the underline and text are gold-light. Titles show a 1px underline only on hover, 6px to 8px below.

### Cards / Containers
- **Unboxed.** A book is its cover with centred serif title, muted author and old-gold price beneath. Posts are text with an optional image. Events and collections are rows closed by a kara; the kara's band widens 2.5 times when its row is hovered or focused (350ms).
- **Admin panels:** white, square, 1px line border.

### Inputs / Fields
- **Style:** white, square, 1px field-line border, 3rem tall. Selects draw a forest chevron.
- **Hover / Focus:** the border turns forest; focus adds a 2px forest outline tight to the edge.
- **Edition choice:** a bordered row with radio and price; selected takes a forest border, panel fill and gold inner hem.

### Navigation
- **Masthead:** a showroom field, 5.25rem tall from 1024px (4rem below), the logo mark in a white roundel with the serif wordmark, links in mist, search, language and cart in gold-light. A full-width foil hairline closes it and draws in from the left once on load (800ms) when motion is welcome.
- **Nav link:** mist, white on hover; a 1px gold-light underline scales in from the left on hover (300ms) and stays, with gold-light text, on the open section.
- **Tabs:** a hairline rail; the active tab has a 3px gold underline and forest text, the rest muted.
- **Phone tab bar:** white, fixed, icon over 13px label; the active item has a 2px gold top edge and forest text.
- **Footer:** a showroom field 8rem below the content: the full logo in a large white roundel, mist links that turn white with a gold-light underline, the WhatsApp number in gold-light, then the foil hairline and copyright.

### Page head
Every inner page opens in the showroom: a centred light serif title, a 4rem gold-light rule 1.5rem below, and an optional mist intro up to 40rem. A collection page uses its kara as the field instead of forest-deep, and a foil hairline closes it.

### House cover
The cover stands in until a photo is uploaded; the photo then fills the same 2:3 frame. Cloth in the collection's kara holds a double foil frame (a gold-light line inset 5% of the width, and a 55% gold-light line inset 6.6%) and centred serif lettering: the Malayalam title in gold-light, sized to fit its longest word, the English title in white at 85% italic, a short foil rule, and the author in gold-light at the foot. Lettering drops away below 7rem to 9rem of width, leaving cloth and frame. On hover the inner frame brightens to full foil as the cover lifts.

### Reader reviews
A white section on the book page, opened by a full-width hairline. A centred serif heading over the foil rule, then a slim summary line (serif average in ink, gold stars, count in muted). Reviews show one at a time as a printed quotation: gold stars, the text in the display serif at clamp(1.375rem, 2.6vw, 2rem) light between gold quote marks, the name in gold-text serif with role and town in muted, the date below. Square forest-outlined previous / next buttons (filled forest on hover) with a "1 / n" count between; arrow keys also step. Each quotation enters with a 600ms fade, 4px blur and 6px rise on the shared easing, off under reduced motion. "Write a review" is an outline button that opens the form.

The review form is a two-part card (max 64rem, hairline border). Left, a 20rem paper-tinted side panel: "Write a review" in display serif 1.75rem, a 3rem foil rule, a muted invitation line and the moderation note, then the rating: five 26px gold stars (radio semantics, hover preview, arrow keys) with the rating named in gold-text serif. Right, on white: name and town side by side, role and review full width, all in the standard `field` box with the label 6px above and "· optional" in muted where it applies; the primary submit sits bottom right. Below 1024px the side panel stacks above the fields and the submit runs full width. The thank-you replaces the card with a foil rule over forest serif on paper.

When a page ends in a green band, the footer meets it with no gap, divided by a foil hairline.

## Do's and Don'ts

### Do:
- **Do** open every page in the showroom and let white reading rooms follow.
- **Do** keep gold to 1px lines, frames, lettering and the one gold button on green.
- **Do** use gold-light on green, gold for lines on white and gold-text for gold type on white.
- **Do** centre section heads over a 4rem foil rule.
- **Do** take a collection's colour and tint from its kara mapping, on every surface.
- **Do** lead with Malayalam, with English titles beneath in muted text.
- **Do** set titles and headings in the serif at 300 or 400, and everything read or pressed in Manjari.
- **Do** use the shared weave easing (cubic-bezier(0.16, 1, 0.3, 1)), and drop the draw-in and drawer slide under reduced motion.
- **Do** keep the healing-hands logo unchanged, on its white roundel.

### Don't:
- **Don't** lay gold as a band, slab or background field.
- **Don't** round the corners of controls, panels, images or covers; only the logo roundel and count pills are round.
- **Don't** cast shadows from cards, buttons or panels; only books lift.
- **Don't** bold headings or add a third typeface.
- **Don't** box catalogue books, posts or events in cards.
- **Don't** use maroon or indigo apart from the collection each belongs to.
