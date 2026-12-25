import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { getBlogPosts } from "@/lib/blogger";
import { getFeaturedBook } from "@/lib/data";
import { JournalSidebar } from "@/components/journal/journal-sidebar";
import { JournalList } from "@/components/journal/journal-list";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/journal">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const t = getDictionary(locale);
  return pageMetadata({ locale, path: "/journal", title: t.seo.journal, description: t.journal.intro });
}

export default async function JournalPage({ params }: PageProps<"/[locale]/journal">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [posts, book] = await Promise.all([getBlogPosts(), getFeaturedBook()]);

  // Only what the list needs crosses to the client (full HTML stays on the server).
  const items = (posts ?? []).map((p) => ({ ...p, html: undefined }));

  return (
    <>
    <PageHead title={t.journal.title} intro={t.journal.intro} />
    <div className="container-page pt-14">
      {posts === null ? (
        <p className="max-w-prose bg-paper-2 px-6 pt-6 pb-5 text-lg">{t.journal.unavailable}</p>
      ) : items.length === 0 ? (
        <p className="max-w-prose bg-paper-2 px-6 pt-6 pb-5 text-lg">{t.journal.empty}</p>
      ) : (
        <div className="grid gap-x-20 gap-y-20 lg:grid-cols-[minmax(0,1fr)_18rem]">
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
    </>
  );
}
