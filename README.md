# Pillathaangi.com

Online bookshop for Pillathaangi Pothakam: Siddha, Varma and Kalari books in Malayalam and English.
Next.js 16 (App Router, Cache Components) · Tailwind CSS 4 · Supabase (Postgres, Storage, Auth).

See `PLAN.md` for the full plan and design decisions.

## Run locally

```bash
npm install
cp .env.example .env.local   # fill in the Supabase keys (optional for the public site)
npm run dev                  # http://localhost:3000 → redirects to /ml or /en
```

Without Supabase keys the public site serves the 15 books from `data/books.json`, so it can be
previewed straight away. The admin panel, reviews and events need Supabase.

## Connect Supabase (one time)

1. Create a project at supabase.com (region: Mumbai `ap-south-1`).
2. In **SQL Editor**, run `supabase/migrations/20261123000000_init.sql`, then `supabase/seed.sql`.
   (Or with the CLI: `npx supabase link --project-ref <ref>` then `npx supabase db push` and run the seed.)
3. Copy the project URL, the anon key and the service_role key from **Project Settings → API** into `.env.local`.
4. Create the admin login: **Authentication → Users → Add user** (email + password, "auto confirm").
5. Give that user admin rights in **SQL Editor**:
   ```sql
   insert into public.admins (user_id)
   select id from auth.users where email = 'admin@example.com';
   ```
6. Restart `npm run dev` and sign in at `/admin/login`.

## Where things live

| Path | What |
| --- | --- |
| `src/app/[locale]/…` | Public pages (`/ml/…`, `/en/…`) |
| `src/app/admin/…` | Admin panel (books, collections, events, reviews, settings) |
| `src/app/admin/actions.ts` | All admin writes (server actions, each checks admin rights) |
| `src/lib/data.ts` | Cached public reads (tagged; admin saves refresh them) |
| `src/lib/blogger.ts` | Journal: reads the Blogger feed, cleans and restyles posts |
| `src/i18n/dictionaries.ts` | All Malayalam and English interface text |
| `src/stores/cart.ts` | Cart (kept in the browser) → WhatsApp message |
| `supabase/migrations` | Database schema, security rules, storage buckets |
| `data/books.json` | Book list extracted from the client's document |
| `scripts/` | `extract-books.mjs` (docx text → books.json), `build-seed.mjs` (→ seed.sql) |

## Deploy

Vercel: import the repo, add the same environment variables (the service_role key only as a
server variable, never `NEXT_PUBLIC_`), deploy. Point `pillathaangi.com`
to Vercel in the domain's DNS settings.
