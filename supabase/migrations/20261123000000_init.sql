-- Pillathaangi: initial schema, row level security and storage.


-- ---------------------------------------------------------------------------
-- Admins allowlist + helper
-- ---------------------------------------------------------------------------
create table public.admins (
  user_id uuid primary key references auth.users (id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.admins where user_id = auth.uid());
$$;

grant execute on function public.is_admin() to anon, authenticated;

-- updated_at trigger
create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Collections
-- ---------------------------------------------------------------------------
create table public.collections (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_ml text not null,
  name_en text not null,
  description_ml text,
  description_en text,
  image_path text,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Books
-- ---------------------------------------------------------------------------
create table public.books (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_ml text not null,
  title_en text,
  subtitle_ml text,
  subtitle_en text,
  description_ml text,
  description_en text,
  -- [{ "title_ml": "...", "title_en": "..." }]
  contents jsonb not null default '[]'::jsonb check (jsonb_typeof(contents) = 'array'),
  language text not null default 'Malayalam',
  binding text,
  published_year int check (published_year between 1800 and 2200),
  isbn text,
  status text not null default 'available'
    check (status in ('available', 'forthcoming', 'out_of_stock')),
  is_published boolean not null default false,
  cover_path text,
  collection_id uuid references public.collections (id) on delete set null,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index books_collection_idx on public.books (collection_id);
create trigger books_touch before update on public.books
  for each row execute function public.touch_updated_at();

create table public.book_contributors (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  name_ml text not null,
  name_en text,
  role text not null check (role in ('author', 'translator', 'editor', 'commentator')),
  sort_order int not null default 0
);
create index book_contributors_book_idx on public.book_contributors (book_id);

-- Price and pages live per edition: a book may be sold as Part 1/2/3 and a set.
create table public.book_editions (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  label_ml text,
  label_en text,
  price_inr int not null check (price_inr >= 0),
  pages int check (pages > 0),
  in_stock boolean not null default true,
  sort_order int not null default 0
);
create index book_editions_book_idx on public.book_editions (book_id);

create table public.book_images (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  path text not null,
  alt text,
  sort_order int not null default 0
);
create index book_images_book_idx on public.book_images (book_id);

-- ---------------------------------------------------------------------------
-- Reviews (moderated)
-- ---------------------------------------------------------------------------
create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  book_id uuid not null references public.books (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 80),
  town text check (char_length(town) <= 80),
  role text check (char_length(role) <= 80),
  rating int not null check (rating between 1 and 5),
  body text not null check (char_length(body) between 1 and 2000),
  status text not null default 'pending' check (status in ('pending', 'approved', 'hidden')),
  -- Salted hash of the sender's IP, used only for rate limiting (never the raw IP).
  ip_hash text,
  created_at timestamptz not null default now()
);
create index reviews_book_idx on public.reviews (book_id, status);
create index reviews_ip_recent_idx on public.reviews (ip_hash, created_at);

create view public.book_rating_summary
with (security_invoker = true) as
select
  book_id,
  count(*)::int as review_count,
  round(avg(rating)::numeric, 1) as average,
  count(*) filter (where rating = 5)::int as stars_5,
  count(*) filter (where rating = 4)::int as stars_4,
  count(*) filter (where rating = 3)::int as stars_3,
  count(*) filter (where rating = 2)::int as stars_2,
  count(*) filter (where rating = 1)::int as stars_1
from public.reviews
where status = 'approved'
group by book_id;

-- ---------------------------------------------------------------------------
-- Events
-- ---------------------------------------------------------------------------
create table public.events (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  title_ml text not null,
  title_en text,
  description_ml text,
  description_en text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  venue text,
  address text,
  map_url text,
  poster_path text,
  registration_url text,
  contact_phone text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (ends_at is null or ends_at >= starts_at)
);
create index events_starts_idx on public.events (starts_at);
create trigger events_touch before update on public.events
  for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------------------
-- Settings (key/value)
-- ---------------------------------------------------------------------------
create table public.settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Row level security
-- ---------------------------------------------------------------------------
alter table public.admins enable row level security;
alter table public.collections enable row level security;
alter table public.books enable row level security;
alter table public.book_contributors enable row level security;
alter table public.book_editions enable row level security;
alter table public.book_images enable row level security;
alter table public.reviews enable row level security;
alter table public.events enable row level security;
alter table public.settings enable row level security;

-- admins: an admin can see the list; nobody writes through the API (use SQL/dashboard).
create policy "admins read" on public.admins for select using (public.is_admin());

-- Public read
create policy "collections public read" on public.collections for select using (true);
create policy "books public read" on public.books for select
  using (is_published or public.is_admin());
create policy "contributors public read" on public.book_contributors for select
  using (exists (select 1 from public.books b where b.id = book_id and (b.is_published or public.is_admin())));
create policy "editions public read" on public.book_editions for select
  using (exists (select 1 from public.books b where b.id = book_id and (b.is_published or public.is_admin())));
create policy "images public read" on public.book_images for select
  using (exists (select 1 from public.books b where b.id = book_id and (b.is_published or public.is_admin())));
create policy "reviews public read" on public.reviews for select
  using (status = 'approved' or public.is_admin());
create policy "events public read" on public.events for select
  using (is_published or public.is_admin());
create policy "settings public read" on public.settings for select using (true);

-- No public insert policy on reviews: the website's server inserts them with the
-- service-role key after spam checks (honeypot, timing, per-IP rate limit).

-- Admin write (all tables)
create policy "collections admin write" on public.collections for all
  using (public.is_admin()) with check (public.is_admin());
create policy "books admin write" on public.books for all
  using (public.is_admin()) with check (public.is_admin());
create policy "contributors admin write" on public.book_contributors for all
  using (public.is_admin()) with check (public.is_admin());
create policy "editions admin write" on public.book_editions for all
  using (public.is_admin()) with check (public.is_admin());
create policy "images admin write" on public.book_images for all
  using (public.is_admin()) with check (public.is_admin());
create policy "reviews admin update" on public.reviews for update
  using (public.is_admin()) with check (public.is_admin());
create policy "reviews admin delete" on public.reviews for delete
  using (public.is_admin());
create policy "events admin write" on public.events for all
  using (public.is_admin()) with check (public.is_admin());
create policy "settings admin write" on public.settings for all
  using (public.is_admin()) with check (public.is_admin());

-- ---------------------------------------------------------------------------
-- Storage: public-read buckets, admin-only writes
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('covers', 'covers', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('book-images', 'book-images', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('events', 'events', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif']),
  ('site', 'site', true, 5242880, array['image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml'])
on conflict (id) do nothing;

create policy "site buckets admin insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('covers', 'book-images', 'events', 'site') and public.is_admin());
create policy "site buckets admin update" on storage.objects for update to authenticated
  using (bucket_id in ('covers', 'book-images', 'events', 'site') and public.is_admin());
create policy "site buckets admin delete" on storage.objects for delete to authenticated
  using (bucket_id in ('covers', 'book-images', 'events', 'site') and public.is_admin());

-- ---------------------------------------------------------------------------
-- Column privileges: visitors never see the rate-limit hash on reviews.
-- ---------------------------------------------------------------------------
revoke select on public.reviews from anon;
grant select (id, book_id, name, town, role, rating, body, status, created_at) on public.reviews to anon;
