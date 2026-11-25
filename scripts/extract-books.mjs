// Builds data/books.json from data/book-details.txt (text extracted from the client's
// "book details_.docx"). Structured fields are written by hand below; descriptions are
// taken verbatim from the document by line range so no Malayalam is retyped.
//
// Usage: node scripts/extract-books.mjs
import { readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const lines = readFileSync(join(root, "data/book-details.txt"), "utf8").split(/\r?\n/);

/** Inclusive 1-based line range → paragraphs joined by blank lines. */
const text = (from, to) =>
  lines
    .slice(from - 1, to)
    .map((l) => l.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n\n");

const SSN = { name_ml: "വലിയറത്തല ശ്രീധരൻ നായർ", name_en: "Valiyarathala Sreedharan Nair" };
const MOHANARAJ = { name_ml: "ഡോ. ടി. മോഹനരാജ്", name_en: "Dr. T. Mohanaraj" };
const DANIEL = { name_ml: "വൈദ്യർ ഡാനിയേൽ സൈമൺ", name_en: "Vaidyar Daniel Simon" };
const AGASTHYA = { name_ml: "അഗസ്ത്യമുനി", name_en: "Agasthya Muni" };

const single = (price, pages) => [{ label_ml: null, label_en: null, price_inr: price, pages }];

// collection: siddha-medicine | varma-therapy | kalariyavirai-series
const books = [
  {
    slug: "rasavada-chinthamani",
    title_ml: "രസവാദചിന്താമണി",
    title_en: "Rasavada Chinthamani",
    subtitle_ml: "അപൂർവ്വ സിദ്ധവൈദ്യ കൈപ്പുസ്തകം",
    contributors: [
      { name_ml: "അജ്ഞാത കർതൃത്വം", name_en: "Author unknown", role: "author" },
      { ...SSN, role: "translator" },
    ],
    editions: single(270, 144),
    desc: [8, 12],
    collection: "siddha-medicine",
  },
  {
    slug: "panchapakshi-vaidya-jyothisham",
    title_ml: "പഞ്ചപക്ഷി വൈദ്യജ്യോതിഷം",
    title_en: "Panchapakshi Vaidya Jyothisham",
    contributors: [
      { ...AGASTHYA, role: "author" },
      { ...SSN, role: "translator" },
    ],
    editions: single(100, 84),
    desc: [20, 21],
    collection: "siddha-medicine",
    note: "Description in the source document appears to be copied from Panchasoothram 500 — confirm with client.",
  },
  {
    slug: "malavakadam",
    title_ml: "മലവാകടം",
    title_en: "Malavakadam",
    subtitle_ml: "പ്രാചീന മലവൈദ്യ യാത്രാക്കുറിപ്പുകൾ",
    contributors: [{ ...SSN, role: "translator" }],
    editions: single(290, 154),
    desc: [29, 35],
    collection: "siddha-medicine",
  },
  {
    slug: "rasavada-soothram",
    title_ml: "രസവാദസൂത്രം",
    title_en: "Rasavada Soothram",
    contributors: [
      { name_ml: "രാമകിരി സിദ്ധർ", name_en: "Ramakiri Siddhar", role: "author" },
      { ...SSN, role: "translator" },
    ],
    editions: single(250, 116),
    desc: [43, 46],
    collection: "siddha-medicine",
  },
  {
    slug: "panchasoothram-500",
    title_ml: "പഞ്ചസൂത്രം 500",
    title_en: "Panchasoothram 500",
    contributors: [
      { ...AGASTHYA, role: "author" },
      { ...SSN, role: "translator" },
    ],
    editions: single(200, 136),
    desc: [54, 56],
    collection: "siddha-medicine",
  },
  {
    slug: "mathirai-alankaram",
    title_ml: "മാത്തിരൈ അലങ്കാരം",
    title_en: "Mathirai Alankaram",
    subtitle_ml: "സിദ്ധൗഷധക്കൂട്ട്",
    contributors: [
      { name_ml: "നല്ലതമ്പി ആശാൻ", name_en: "Nallathambi Asan", role: "author" },
      { ...DANIEL, role: "translator" },
      { ...MOHANARAJ, role: "editor" },
    ],
    editions: single(260, 202),
    desc: [66, 70],
    collection: "siddha-medicine",
  },
  {
    slug: "vaidya-chinthamani-700",
    title_ml: "വൈദ്യചിന്താമണി 700",
    title_en: "Vaidya Chinthamani 700",
    contributors: [
      { name_ml: "യാക്കോബ് സിദ്ധർ", name_en: "Yakob Siddhar", role: "author" },
      { name_ml: "പി. പി. എ. ഖാദർ വൈദ്യർ", name_en: "P. P. A. Khader Vaidyar", role: "translator" },
    ],
    editions: single(900, 716),
    desc: [77, 82],
    collection: "siddha-medicine",
    featured: true,
  },
  {
    slug: "siddha-vaidya-rathnakaram",
    title_ml: "സിദ്ധവൈദ്യ രത്നാകരം",
    title_en: "Siddha Vaidya Rathnakaram",
    contributors: [{ ...SSN, role: "author" }],
    editions: [
      { label_ml: "ഒന്നാംഭാഗം", label_en: "Part 1", price_inr: 415, pages: 272 },
      { label_ml: "രണ്ടാംഭാഗം", label_en: "Part 2", price_inr: 420, pages: 282 },
      { label_ml: "മൂന്നാംഭാഗം", label_en: "Part 3", price_inr: 340, pages: 224 },
      { label_ml: "മൂന്നുഭാഗങ്ങൾ ഒരുമിച്ച്", label_en: "Complete set (3 parts)", price_inr: 975, pages: 670 },
    ],
    desc: [85, 90],
    collection: "siddha-medicine",
  },
  {
    slug: "udharamaya-kuri",
    title_ml: "ഉദരമയക്കുറി",
    title_en: "Udharamaya Kuri",
    subtitle_ml: "ഉദരചികിത്സ",
    contributors: [
      { name_ml: "കുംഭമുനി", name_en: "Kumbhamuni", role: "author" },
      { ...DANIEL, role: "translator" },
      { ...MOHANARAJ, role: "editor" },
    ],
    editions: single(490, 336),
    desc: [112, 116],
    collection: "siddha-medicine",
  },
  {
    slug: "adi-marma-sookshmam",
    title_ml: "അടിമർമ്മസൂക്ഷം",
    title_en: "Adi Marma Sookshmam",
    subtitle_ml: "മർമ്മവൈദ്യ രഹസ്യം",
    contributors: [
      { name_ml: "യുഗിമുനി", name_en: "Yugi Muni", role: "author" },
      { name_ml: "എസ്. ശശിധരൻ വൈദ്യർ", name_en: "S. Sasidharan Vaidyar", role: "translator" },
      { ...MOHANARAJ, role: "editor" },
    ],
    editions: single(170, 140),
    desc: [126, 131],
    collection: "varma-therapy",
  },
  {
    slug: "maruthuva-asiriyam",
    title_ml: "മരുതുവ ആസിരിയം",
    title_en: "Maruthuva Asiriyam",
    subtitle_ml: "സിദ്ധമരുന്നിൻ കുറിപ്പടികൾ",
    contributors: [
      { name_ml: "മിഖേൽ ജ്ഞാനിയാർ", name_en: "Mikhel Njaniyar", role: "author" },
      { ...SSN, role: "translator" },
      { ...MOHANARAJ, role: "editor" },
    ],
    // Price and pages missing from the source document — kept unpublished until supplied.
    editions: [],
    desc: [139, 142],
    collection: "siddha-medicine",
    unpublished: true,
    note: "Price and pages missing in source document.",
  },
  {
    slug: "varma-sara-sangraham",
    title_ml: "വർമ്മസാര സംഗ്രഹം",
    title_en: "Varma Sara Sangraham",
    contributors: [{ ...SSN, role: "author" }],
    editions: single(415, 273),
    desc: [148, 151],
    collection: "varma-therapy",
  },
  {
    slug: "aanandakandam",
    title_ml: "ആനന്ദകന്ദം",
    title_en: "Aanandakandam",
    contributors: [
      { name_ml: "മാന്ഥാനഭൈരവൻ", name_en: "Manthana Bhairavan", role: "author" },
      { ...SSN, role: "translator" },
    ],
    editions: single(750, 316),
    desc: [159, 160],
    collection: "siddha-medicine",
  },
  {
    slug: "karuvoorar-palathirattu-300",
    title_ml: "കരുവൂരാർ പലതിരട്ട് 300",
    title_en: "Karuvoorar Palathirattu 300",
    contributors: [
      { name_ml: "കരുവൂരാർ സിദ്ധർ", name_en: "Karuvoorar Siddhar", role: "author" },
      { ...SSN, role: "translator" },
    ],
    editions: single(260, 176),
    desc: [168, 170],
    collection: "siddha-medicine",
  },
  {
    // From the current live site (forthcoming).
    slug: "kalariyavirai-palashakalangal-1",
    title_ml: "കളരിയാവിരൈ പലശകലങ്ങൾ (ഒന്നാംഭാഗം)",
    title_en: "Kalariyavirai Palashakalangal (Part 1)",
    contributors: [{ name_ml: "പി. കെ. ശശിധരൻ", name_en: "P. K. Sasidharan", role: "author" }],
    editions: [],
    description_ml:
      "കളരിവിദ്യയെക്കുറിച്ച് നിലവിലുള്ള ചരിത്ര, സാംസ്കാരിക ധാരണകൾ തിരുത്തിയെഴുതാൻ സഹായിക്കുന്ന സമഗ്രമായ ഗവേഷണത്തെളിവുകളും മറ്റ് വിവരങ്ങളും സമാഹരിച്ചിട്ടുള്ള ഒരു പുസ്തകമാണിത്.",
    collection: "kalariyavirai-series",
    status: "forthcoming",
  },
];

const out = books.map((b, i) => ({
  slug: b.slug,
  title_ml: b.title_ml,
  title_en: b.title_en,
  subtitle_ml: b.subtitle_ml ?? null,
  subtitle_en: null,
  description_ml: b.description_ml ?? text(...b.desc),
  description_en: null,
  contents: [],
  language: "Malayalam",
  binding: null,
  published_year: null,
  status: b.status ?? "available",
  is_published: !b.unpublished,
  is_featured: !!b.featured,
  collection: b.collection,
  sort_order: i + 1,
  contributors: b.contributors.map((c, j) => ({ ...c, sort_order: j })),
  editions: b.editions.map((e, j) => ({ ...e, in_stock: true, sort_order: j })),
  note: b.note ?? null,
}));

writeFileSync(join(root, "data/books.json"), JSON.stringify(out, null, 2) + "\n");
console.log(`Wrote ${out.length} books to data/books.json`);
for (const b of out) {
  console.log(
    `${String(b.sort_order).padStart(2)} ${b.slug.padEnd(34)} ${b.editions.map((e) => `₹${e.price_inr}/${e.pages}p`).join(", ") || "-"}  desc ${b.description_ml.length} chars`,
  );
}
