import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";
import { PageHead } from "@/components/page-head";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).about.title };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  const [first, ...rest] = t.about.body;
  return (
    <>
    <PageHead title={t.about.title} />
    <div className="container-page grid items-center gap-x-20 gap-y-12 pt-16 lg:grid-cols-[minmax(0,1fr)_26rem]">
      <div>
        <p className="max-w-[44rem] font-display text-[clamp(1.375rem,2vw,1.75rem)] leading-[1.7] font-light">{first}</p>
        {rest.map((p, i) => (
          <p key={i} className="mt-7 max-w-prose text-lg">{p}</p>
        ))}
        <Link href={`/${locale}/books`} className="btn btn-primary mt-10">{t.home.browse}</Link>
      </div>
      <Image
        src={locale === "ml" ? "/brand/logo-1.png" : "/brand/logo-3.png"}
        alt="Pillathaangi Pothakam"
        width={416}
        height={416}
        className="mx-auto h-auto w-72 max-lg:order-first lg:w-full"
        priority
      />
    </div>
    </>
  );
}
