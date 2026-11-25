import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { getBlogPosts } from "@/lib/blogger";
import { getFeaturedBook } from "@/lib/data";
import { JournalSidebar } from "@/components/journal/journal-sidebar";
import { JournalList } from "@/components/journal/journal-list";

export async function generateMetadata({ params }: PageProps<"/[locale]/journal">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return { title: t.journal.title, description: t.journal.intro };
}

export default async function JournalPage({ params }: PageProps<"/[locale]/journal">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [posts, book] = await Promise.all([getBlogPosts(), getFeaturedBook()]);

  // Only what the list needs crosses to the client (full HTML stays on the server).
  const items = (posts ?? []).map((p) => ({ ...p, html: undefined }));

  return (
    <div className="container-page py-12">
      <h1 className="font-serif text-5xl">{t.journal.title}</h1>
      <p className="mt-3 mb-8 text-muted">{t.journal.intro}</p>
      {posts === null ? (
        <p className="border-t border-line py-10 text-muted">{t.journal.unavailable}</p>
      ) : items.length === 0 ? (
        <p className="border-t border-line py-10 text-muted">{t.journal.empty}</p>
      ) : (
        <div className="grid gap-14 lg:grid-cols-[minmax(0,1fr)_280px]">
          <div className="min-w-0">
            {/* Reads ?m=YYYY-MM from the URL (archive links), so it streams after the shell. */}
            <Suspense>
              <JournalList posts={items} locale={locale} />
            </Suspense>
          </div>
          <JournalSidebar posts={items} locale={locale} book={book} />
        </div>
      )}
    </div>
  );
}
