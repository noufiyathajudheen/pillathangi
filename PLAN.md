# Pillathaangi.com rebuild plan

## Status (2026-11-23)

Built: phases 0–7. That covers setup, the schema with security rules and seed, the public catalogue, the cart and WhatsApp ordering, the admin panel, events, the journal from Blogger, and reviews.

Remaining:
- Connect a real Supabase project (README steps 1–6)
- Real cover photos
- Answers to the open questions (§8)
- Phone-size visual QA
- Deploy to Vercel and move the DNS

Deviations from the plan:
- **Translations:** uses Next's built-in dictionary pattern (`src/i18n/dictionaries.ts`) instead of `next-intl`. Next 16 supports this natively and it works with Cache Components.
- **Cache refresh:** uses Next 16 `"use cache"` + `cacheTag`/`updateTag` instead of `fetch` revalidate options.
- **Only Vercel + Supabase:** no Cloudflare Turnstile. Reviews are inserted by the server (service-role key) after a honeypot, fill-time and per-IP rate-limit check; there is no public insert policy.
- **Blog:** the address is confirmed as `pillathaangi.blogspot.com` (182 posts, no labels). Post addresses use `YYYY-MM-name`, because Blogger reuses short names such as `5.html` across months.

An online bookshop for Siddha, Varma and Kalari books in Malayalam and English. It also has a journal pulled from Blogger, an events section, and an admin area for managing content.

**Sources used**
- `Pillathaangi Redesign.pdf`: the approved design direction (14 slides)
- `pillathaangi/website/books/book details_.docx`: 14 books with Malayalam title, author/translator, price, pages and description
- `pillathaangi/website/books/format.docx`: required fields per book (cover, title, author/editor/translator, price, description, pages, feedback, buy button, contact)
- `pillathaangi/website/logo/`: logo as AI/PDF/SVG/PNG
- `pillathaangi.com` (current): renders client-side only, so the fetched HTML is empty. Slide 2 of the PDF shows what it looks like now: one forthcoming-book hero and a WhatsApp button.

---

## 1. Stack

| Layer | Choice | Why |
|---|---|---|
| Framework | **Next.js (App Router, latest stable)** + TypeScript | Server components, ISR, server actions, image optimisation |
| Styling | **Tailwind CSS v4** (design tokens in `@theme`) + a few headless primitives (Radix / shadcn/ui for admin) | Matches the PDF palette exactly; fast admin UI |
| Database | **Supabase Postgres** with Row Level Security | Books, events, reviews, settings |
| Files | **Supabase Storage** | Book covers, gallery images, event posters |
| Auth | **Supabase Auth** (email + password or magic link), admins only | No customer accounts needed. Orders go through WhatsApp. |
| i18n | **next-intl**, `/ml` (default) and `/en` | "Malayalam first, English one tap away" |
| Cart | **Zustand** + `localStorage` | Client-only cart that builds the WhatsApp message |
| Forms/validation | React Hook Form + **Zod** | Shared schemas for the admin forms and server actions |
| Blog | **Blogger JSON feed** fetched on the server with ISR | Keeps Blogger as the writing tool |
| Anti-spam | Server-side checks on the review form: honeypot, minimum fill time, 3 per IP per hour (salted hash), pending-queue cap | Keeps the stack to Vercel + Supabase only |
| Hosting | **Vercel** (site) + Supabase (free → Pro when needed) | Zero-ops, preview deployments |
| Fonts | `next/font`: Cormorant Garamond, Noto Serif Malayalam, Hanken Grotesk | From the PDF, slide 4 |

### Design tokens (from PDF)
```
forest #3E5F4D  (buttons, primary)
sage   #6F8F7B  (covers)
mint   #AFC8B4  (covers)
sand   #D8C7A6  (covers)
cream  #F4EBDD  (panels)
```
English headings use Cormorant Garamond. Malayalam book titles use Noto Serif Malayalam. Body text and buttons use Hanken Grotesk, with Noto Sans Malayalam as the fallback for Malayalam body text.

---

## 2. Sitemap

**Public** (each route exists under both `/ml` and `/en`)
| Route | Content |
|---|---|
| `/` | Hero + **Book of the month**, "How ordering works" (3 steps), new titles, collections strip, latest journal posts, upcoming events |
| `/books` | All books: live search (title / author / subject), collection tabs (All, Siddha medicine, Varma therapy, Kalariyavirai series, Forthcoming), sort (recommended, price, newest) |
| `/books/[slug]` | Cover gallery, ML + EN title, author/translator, rating, price, stock, qty + **Add to cart**, **Order on WhatsApp**, specs (language, pages, binding, year), About / Contents tabs, reviews + write-a-review |
| `/collections`, `/collections/[slug]` | 3 collections with intro and their books |
| `/journal` | Blogger posts with category (label) filter |
| `/journal/[slug]` | Full post rendered in the site's design |
| `/events` | Upcoming and past events |
| `/events/[slug]` | Poster, date/time, venue + map link, description, contact/register via WhatsApp |
| `/about`, `/how-to-order` | Static, editable later |
| Cart drawer | Line items, qty, total, **Send order on WhatsApp**, copy-number fallback |

Mobile layout follows slide 11: a bottom tab bar with Home, Books, Journal and Cart, plus a header menu for Events and About.

**Admin** (`/admin`, no i18n, English UI)
| Route | Content |
|---|---|
| `/admin/login` | Supabase Auth |
| `/admin` | Dashboard: counts, pending reviews, upcoming events |
| `/admin/books` (+ `/new`, `/[id]`) | CRUD, drag-drop cover + gallery upload, editions/volumes, contents editor, flags (featured, forthcoming, published), stock |
| `/admin/collections` | CRUD + ordering |
| `/admin/events` (+ `/new`, `/[id]`) | CRUD, poster upload, publish toggle |
| `/admin/reviews` | Approve / hide / delete |
| `/admin/settings` | WhatsApp number, free-postage threshold, UPI ID, announcement bar text (ML/EN), Book of the month, Blogger URL |

---

## 3. Data model (Supabase)

```sql
collections (
  id uuid pk, slug text unique,
  name_ml text, name_en text, description_ml text, description_en text,
  image_path text, sort_order int
)

books (
  id uuid pk, slug text unique,
  title_ml text not null, title_en text,          -- transliterated/English title
  subtitle_ml text, subtitle_en text,             -- e.g. "അപൂർവ്വ സിദ്ധവൈദ്യ കൈപ്പുസ്തകം"
  description_ml text, description_en text,
  contents jsonb,                                 -- [{title_ml, title_en}] chapter list
  language text default 'Malayalam',
  binding text, published_year int, isbn text,
  status text check (status in ('available','forthcoming','out_of_stock')),
  is_published bool default false,
  is_featured bool default false,                 -- book of the month (enforce one via settings)
  cover_path text,                                -- storage path
  collection_id uuid fk collections,
  sort_order int, created_at, updated_at
)

book_contributors (                               -- author / translator / editor
  id uuid pk, book_id fk, name_ml text, name_en text,
  role text check (role in ('author','translator','editor','commentator')),
  sort_order int
)

book_editions (                                   -- price/pages live here
  id uuid pk, book_id fk,
  label_ml text, label_en text,                   -- "ഒന്നാംഭാഗം", "Complete set", or null for single
  price_inr int not null, pages int,
  in_stock bool default true, sort_order int
)
-- Needed because സിദ്ധവൈദ്യ രത്നാകരം sells as Part 1/2/3 (₹415/420/340) and a 3-part set (₹975).

book_images (id, book_id fk, path text, alt text, sort_order int)

reviews (
  id uuid pk, book_id fk, name text, town text, role text,
  rating int check (rating between 1 and 5), body text,
  status text default 'pending' check (status in ('pending','approved','hidden')),
  created_at
)

events (
  id uuid pk, slug text unique,
  title_ml text, title_en text, description_ml text, description_en text,
  starts_at timestamptz, ends_at timestamptz,
  venue text, address text, map_url text,
  poster_path text, registration_url text, contact_phone text,
  is_published bool default false, created_at
)

settings (key text pk, value jsonb)               -- whatsapp_number, free_postage_over, upi_id, announcement, featured_book_id, blogger_url

admins (user_id uuid pk references auth.users)    -- allowlist
```

**Views / helpers**
- `book_rating_summary` view: average rating and count per star, approved reviews only
- `is_admin()` SQL function: `exists(select 1 from admins where user_id = auth.uid())`

**RLS**
- Public (`anon`): `select` on published books, editions, contributors, images, collections, published events, approved reviews, settings
- No public `insert` on `reviews`: the server action saves them as `pending` with the service-role key after spam checks; visitors can't read the `ip_hash` column
- Admin: full access wherever `is_admin()` is true

**Storage buckets**
- `covers`, `book-images`, `events`, `site`: public read, admin-only write (storage RLS uses `is_admin()`)
- Uploads are resized and converted to WebP on the client before upload (e.g. `browser-image-compression`), and `next/image` serves them

---

## 4. Key features: how each works

### Cart → WhatsApp order (PDF slide 9)
- A Zustand store persisted to `localStorage` holds `[{editionId, bookTitle, editionLabel, price, qty}]`.
- **Send order on WhatsApp** builds this message:
  ```
  Hello, I'd like to order these books:
  1. Vaidya Chinthamani 700 x 1 = ₹900
  2. Adi Marma Sookshmam x 2 = ₹340
  Total: ₹1,240
  ```
  It is URL-encoded and opened with `https://wa.me/<number>?text=…`. The message is in Malayalam when the site language is ML.
- Fallbacks: show the number with a **Copy** button, and copy the whole message to the clipboard.
- The number and free-postage threshold come from `settings`, so the admin can edit them.
- Prices are re-validated against the DB when the cart drawer opens, in case a price changed since it was added.
- *Later option*: a Razorpay/UPI payment link. Out of scope for v1.

### Blogger journal
- Source: the Blogger feed, e.g. `https://<blog>.blogspot.com/feeds/posts/default?alt=json&max-results=50`. It is public and needs no API key. Labels become categories.
  - Alternative: the Blogger API v3 with an API key, if the blog is large or we need search.
- Fetched in a server component with `fetch(url, { next: { revalidate: 3600, tags: ['blog'] } })`. Admin settings get a **Refresh journal** button that calls `revalidateTag('blog')`.
- Post HTML is sanitised with `sanitize-html` and styled with Tailwind Typography (`prose`). Image URLs are rewritten so Blogger's `s1600` images are requested at a sensible size.
- Slug = the Blogger post path (`/2026/09/the-108-varma-points.html` → `the-108-varma-points`), mapped back to the post ID.
- SEO: every post gets "Originally published on Blogger" and a link. **Decision needed**: which URL should be canonical (see §8).

### Admin book upload
- The form has tabs: Basics (ML/EN titles, subtitle, slug auto-generated from EN title), Contributors, Editions & prices, Description & contents, Images, Visibility.
- Images are uploaded straight from the browser to Supabase Storage with the admin's session (RLS-protected), and the form stores only the path.
- Saving runs a server action: Zod validation, then the DB write, then `revalidatePath('/[locale]/books')`, `/books/[slug]` and `/`, so the public pages update in seconds.
- Admins can preview drafts at `/books/[slug]?preview=1`. This works only when an admin session is present.

### Events
- `/events` lists upcoming events (`starts_at >= now()`) ascending, then past events descending, collapsed under "Past events".
- The home page shows the next 1–2 upcoming events.
- Each event's JSON-LD uses the `Event` schema for Google rich results.
- Registration uses a WhatsApp prefilled message ("I'd like to register for <event>") or an external URL.

### Reviews
- A public form (name, town, role, rating, text) goes into `pending`. The server saves it with the service-role key after spam checks; visitors cannot write to the table directly. The admin approves it.
- The book page shows the average rating, the per-star breakdown and the approved reviews (PDF slide 8).

### Search & filtering
- The catalogue is small (~15 books), so the books page loads all published books on the server and filters/sorts on the client for instant search.
- Matching is diacritic/case-insensitive against ML title, EN title, contributors and subtitle.
- If the catalogue grows past a few hundred books, move to Postgres `pg_trgm` search via an RPC.

### SEO & performance
- `generateMetadata` per page, `hreflang` alternates for ml/en, `sitemap.ts`, `robots.ts`
- JSON-LD: `Book` + `Offer` on book pages, `Event` on events, `Organization` on home
- OG images generated with `next/og` (cover + title)
- Static generation plus on-demand revalidation for all public pages. Aim for Lighthouse 95+ on mobile.

---

## 5. Project structure

```
pillathangi-website/
├─ src/
│  ├─ app/
│  │  ├─ [locale]/
│  │  │  ├─ layout.tsx                 # header, announcement bar, tab bar, cart drawer
│  │  │  ├─ page.tsx                   # home
│  │  │  ├─ books/page.tsx, books/[slug]/page.tsx
│  │  │  ├─ collections/…, journal/…, events/…
│  │  │  └─ about/page.tsx, how-to-order/page.tsx
│  │  ├─ admin/
│  │  │  ├─ layout.tsx                 # auth guard (server), sidebar
│  │  │  ├─ login/page.tsx
│  │  │  ├─ books/…, collections/…, events/…, reviews/…, settings/…
│  │  ├─ sitemap.ts, robots.ts
│  ├─ components/{ui,book,cart,journal,events,admin}/
│  ├─ lib/
│  │  ├─ supabase/{server.ts,client.ts,middleware.ts}
│  │  ├─ blogger.ts                    # fetch + normalise + sanitise
│  │  ├─ whatsapp.ts                   # message builder
│  │  ├─ queries/                      # typed data access
│  │  └─ validations/                  # zod schemas
│  ├─ stores/cart.ts
│  ├─ i18n/{routing.ts,request.ts}
│  └─ middleware.ts                    # next-intl + Supabase session refresh, /admin guard
├─ messages/{ml.json,en.json}          # UI strings
├─ supabase/
│  ├─ migrations/*.sql                 # schema, RLS, storage policies
│  └─ seed.sql                         # 14 books from book details_.docx, 3 collections
├─ public/logo/…                       # SVG logo from the assets folder
└─ .env.local                          # NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_SERVICE_ROLE_KEY, TURNSTILE_*
```
Types are generated with `supabase gen types typescript` and stored in `src/lib/database.types.ts`.

---

## 6. Content migration (from the docx)

The book list has 14 entries. Price and pages are parsed per book, and the description is kept in Malayalam.

| # | Title (ML) | Price | Pages | Notes |
|---|---|---|---|---|
| 1 | രസവാദചിന്താമണി | ₹270 | 144 | tr. വലിയറത്തല ശ്രീധരൻനായർ |
| 2 | പഞ്ചപക്ഷി വൈദ്യജ്യോതിഷം – അഗസ്ത്യമുനി | ₹100 | 84 | description looks copied from പഞ്ചസൂത്രം 500, check |
| 3 | മലവാകടം (പ്രാചീന മലവൈദ്യ യാത്രാക്കുറിപ്പുകൾ) | ₹290 | 154 | |
| 4 | രസവാദസുത്രം | ₹250 | 116 | |
| 5 | പഞ്ചസുത്രം 500 | ₹200 | 136 | |
| 6 | മാത്തിരൈ അലങ്കാരം (സിദ്ധൗഷധക്കൂട്ട്) | ₹260 | 202 | |
| 7 | വൈദ്യചിന്താമണി 700 – യാക്കോബ് സിദ്ധർ | ₹900 | 716 | |
| 8 | സിദ്ധവൈദ്യ രത്നാകരം | ₹415 / ₹420 / ₹340 / set ₹975 | 272 / 282 / 224 / 670 | **4 editions** |
| 9 | ഉദരമയക്കുറി (ഉദരചികിത്സ) | ₹490 | 336 | |
| 10 | അടിമർമ്മസൂക്ഷം (മർമ്മവൈദ്യ രഹസ്യം) | ₹170 | 140 | |
| 11 | മരുതുവ ആസിരിയം (സിദ്ധമരുന്നിൻ കുറിപ്പടികൾ) | ? | ? | price/pages missing in docx |
| 12 | വർമ്മസാര സംഗ്രഹം | ₹415 | 273 | |
| 13 | ആനന്ദകന്ദം – മാന്ഥാനഭൈരവൻ | ₹750 | 316 | |
| 14 | കരുവൂരാർ പലതിരട്ട് 300 | ₹260 | 176 | |
| + | കളരിയാവിരൈ പലശകലങ്ങൾ (ഒന്നാംഭാഗം) | — | — | forthcoming, from the current site |

Note: the prices in the PDF prototype are placeholders (e.g. Vaidya Chinthamani ₹975). **The docx is the source of truth.**

Gaps to fill: the `cover photos/` folder is **empty**, there are no English titles or transliterations, and nothing says which book belongs to which collection. Until real cover photos arrive, the site renders the "designed placeholder cover" from the PDF (title + author on a palette colour).

---

## 7. Phases & timeline (estimate)

| Phase | Work | Est. |
|---|---|---|
| **0. Setup** | Next.js + Tailwind v4 + next-intl scaffold, Supabase project, env, Vercel preview, fonts/tokens, logo | 1 day |
| **1. Data layer** | Migrations, RLS, storage buckets + policies, generated types, seed 14 books | 1–2 days |
| **2. Public catalogue** | Layout (header, announcement bar, mobile tab bar, language switch), home, books list (search/filter/sort), book detail, collections, placeholder covers | 3–4 days |
| **3. Cart + WhatsApp** | Zustand cart, drawer, message builder (ML/EN), single-book "Order on WhatsApp", copy fallback | 1 day |
| **4. Admin** | Auth + guard, books CRUD with image upload & editions, collections, settings, revalidation | 3–4 days |
| **5. Events** | Schema done in phase 1. Public list/detail, home widget, admin CRUD | 1–2 days |
| **6. Journal (Blogger)** | Feed fetch, normalise, sanitise, list/detail, label filter, refresh button | 1–2 days |
| **7. Reviews** | Form + spam checks, moderation, rating summary | 1 day |
| **8. Polish & launch** | SEO/JSON-LD, sitemap, OG images, a11y, Lighthouse, test at phone/tablet/desktop sizes, DNS cutover of pillathaangi.com to Vercel, redirects from old URLs | 2 days |

**Total: ~3 weeks** for one developer.

---

## 8. Open questions

1. **Blogger URL**: the current site's poster shows `pillathaangi.blogspot.com`. Is that the blog to pull from?
2. **Canonical for journal posts**: should the new site be canonical (better for "articles that bring readers in from Google"; Blogger stays as an editor only), or the Blogger original?
3. **Cover photos**: the folder is empty. When will the photos arrive? Until then we use designed placeholders.
4. **English titles**: should we add transliterated/English titles (shown in italics under the Malayalam title in the design)?
5. **Collections**: confirm which book goes in Siddha medicine / Varma therapy / Kalariyavirai.
6. **Book 11** (മരുതുവ ആസിരിയം): price and page count are missing.
7. **WhatsApp number**: is +91 94472 62817 (from the design) correct? Also needed: the UPI ID and the postage rules (free over ₹1000?).
8. **Events**: is WhatsApp registration enough, or do you need a sign-up form with an attendee list in the admin?
9. **Admins**: who needs logins? Is one shared account enough, or should each person have their own?
10. **Online payment**: WhatsApp + UPI only for v1 (as designed), or add Razorpay now?
