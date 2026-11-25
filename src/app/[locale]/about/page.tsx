import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { getDictionary, isLocale } from "@/i18n/dictionaries";

export async function generateMetadata({ params }: PageProps<"/[locale]/about">): Promise<Metadata> {
  const { locale } = await params;
  if (!isLocale(locale)) return {};
  return { title: getDictionary(locale).about.title };
}

export default async function AboutPage({ params }: PageProps<"/[locale]/about">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const t = getDictionary(locale);
  return (
    <div className="container-page grid gap-12 py-12 md:grid-cols-[2fr_1fr]">
      <div>
        <h1 className="font-serif text-5xl">{t.about.title}</h1>
        <div className="mt-8 max-w-prose space-y-5 text-lg leading-relaxed">
          {t.about.body.map((p, i) => <p key={i}>{p}</p>)}
        </div>
      </div>
      <Image src={locale === "ml" ? "/brand/logo-1.png" : "/brand/logo-2.png"} alt="Pillathaangi Pothakam" width={360} height={360} className="mx-auto w-64 md:w-full" />
    </div>
  );
}
