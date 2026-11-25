export type Locale = "ml" | "en";

export type BookStatus = "available" | "forthcoming" | "out_of_stock";
export type ContributorRole = "author" | "translator" | "editor" | "commentator";

export type Contributor = {
  id?: string;
  name_ml: string;
  name_en: string | null;
  role: ContributorRole;
  sort_order: number;
};

export type Edition = {
  id: string;
  label_ml: string | null;
  label_en: string | null;
  price_inr: number;
  pages: number | null;
  in_stock: boolean;
  sort_order: number;
};

export type BookImage = { id: string; path: string; alt: string | null; sort_order: number };

export type ContentsEntry = { title_ml: string; title_en?: string | null };

export type Collection = {
  id: string;
  slug: string;
  name_ml: string;
  name_en: string;
  description_ml: string | null;
  description_en: string | null;
  image_path: string | null;
  sort_order: number;
};

export type Book = {
  id: string;
  slug: string;
  title_ml: string;
  title_en: string | null;
  subtitle_ml: string | null;
  subtitle_en: string | null;
  description_ml: string | null;
  description_en: string | null;
  contents: ContentsEntry[];
  language: string;
  binding: string | null;
  published_year: number | null;
  isbn: string | null;
  status: BookStatus;
  is_published: boolean;
  cover_path: string | null;
  collection_id: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
  contributors: Contributor[];
  editions: Edition[];
  images: BookImage[];
  collection: Pick<Collection, "slug" | "name_ml" | "name_en"> | null;
};

export type RatingSummary = {
  review_count: number;
  average: number;
  stars: [number, number, number, number, number]; // index 0 = 1 star … 4 = 5 stars
};

export type Review = {
  id: string;
  book_id: string;
  name: string;
  town: string | null;
  role: string | null;
  rating: number;
  body: string;
  status: "pending" | "approved" | "hidden";
  created_at: string;
};

export type SiteEvent = {
  id: string;
  slug: string;
  title_ml: string;
  title_en: string | null;
  description_ml: string | null;
  description_en: string | null;
  starts_at: string;
  ends_at: string | null;
  venue: string | null;
  address: string | null;
  map_url: string | null;
  poster_path: string | null;
  registration_url: string | null;
  contact_phone: string | null;
  is_published: boolean;
};

export type Settings = {
  whatsapp_number: string;
  free_postage_over: number | null;
  upi_id: string | null;
  announcement_ml: string | null;
  announcement_en: string | null;
  blogger_url: string | null;
  featured_book_slug: string | null;
};
