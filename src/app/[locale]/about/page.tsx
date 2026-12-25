import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { pageMetadata } from "@/lib/seo";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  const { about } = getDictionary(locale);
  return pageMetadata({ locale, path: "/about", title: about.title, description: about.body.join(" ") });
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [first, ...rest] = t.about.body;
  return (
    <>
    <PageHead title={t.about.title} />
    <div className="container-page grid items-center gap-x-[var(--gap-columns)] gap-y-12 pt-14 lg:grid-cols-12 lg:pt-20">
      <div className="lg:col-span-7">
        <p className="max-w-[40ch] text-[clamp(1.375rem,0.8vw+1.1rem,1.75rem)] leading-[1.6]">{first}</p>
        {rest.map((p, i) => (
          <p key={i} className="mt-6 max-w-prose text-lg text-ink-2">{p}</p>
        ))}
        <Link href={`/${locale}/books`} className="btn btn-primary mt-10">{t.home.browse}</Link>
      </div>
      <Image
        src={locale === "ml" ? "/brand/logo-1.png" : "/brand/logo-3.png"}
        alt="Pillathaangi Pothakam"
        width={416}
        height={416}
        className="mx-auto h-auto w-64 max-lg:order-first lg:col-span-4 lg:col-start-9 lg:w-full"
        priority
      />
    </div>
    </>
  );
}
