# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users
Two audiences, equally important (confirmed):
- Practitioners and students (vaidyars, asans, Siddha/Ayurveda students) who know these texts and want to find and order one quickly.
- Curious general readers, drawn in by the journal and the collections, who need to be introduced to the books.

Inferred from the repository: most read Malayalam and many arrive on phones; orders go through WhatsApp.

Administrators (the publisher) manage books, collections, events, reviews and settings in an English admin panel.

## Product Purpose
The online bookshop of Pillathaangi Pothakam, a publisher of classical Siddha medicine, Varma therapy and Kalari texts in Malayalam. It shows the catalogue, takes orders over WhatsApp, carries the publisher's Blogger journal and lists events.

## Positioning
Works that often survive only as Tamil palm-leaf manuscripts, brought into Malayalam print with translation and commentary (source: About page copy).

## Operating Context
- Cart builds a WhatsApp message; order and postage are confirmed by the publisher; payment is by UPI; books are posted.
- Journal articles are written in Blogger (pillathaangi.blogspot.com) and rendered in the site. They carry mixed emoji, posters and uneven formatting.
- Content is managed in /admin, backed by Supabase.

## Capabilities and Constraints
- Next.js 16, Tailwind v4, Supabase; Vercel hosting. `/ml` (default) and `/en`.
- 15 books in seed data across three collections; some have several editions; one is forthcoming.
- No customer accounts and no online payment.
- Keep all current text, routes and features: search, filter, sort, cart, WhatsApp ordering, reviews, events, journal (confirmed).
- Cover photos are not yet uploaded, so books need a designed stand-in cover; real covers must replace it when uploaded.
- Undecided: UPI ID, price and pages for Maruthuva Asiriyam.

## Brand Commitments
- Logo (healing hands, with its Malayalam and English lettering) is kept unchanged (confirmed).
- Malayalam is the default language and leads the design (confirmed).
- The green/cream palette of the earlier PDF proposal is not binding (confirmed by omission).

## Evidence on Hand
- `data/books.json`, `data/site.json`, `data/book-details.txt`; logo in `public/brand/`; the live Blogger feed.
- No testimonials, sales figures, awards, author portraits or book photographs. Do not fabricate them.

## Product Principles
- Someone who knows the book's name reaches its order button in seconds.
- Someone who does not know the tradition can tell the three collections apart and find a place to start.
- Malayalam script is set first and set well; English accompanies it.
- Ordering stays a conversation: the site prepares the message, people finish it.
- Claim nothing medical the books and publisher do not.

## Standing Preference
The publisher asked for an app that is neat, clean, professional, modern and very classy, and not funky (confirmed). This replaces the earlier PDF look.
