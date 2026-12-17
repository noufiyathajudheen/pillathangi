"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";

/** Offers the other language: swaps the first path segment between /ml and /en, keeping the rest of the path. */
export function LanguageSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? `/${locale}`;
  const other: Locale = locale === "ml" ? "en" : "ml";
  return (
    <Link
      href={pathname.replace(/^\/(ml|en)(?=\/|$)/, `/${other}`)}
      lang={other}
      hrefLang={other}
      className="inline-flex min-h-11 items-center pt-1 text-[0.9375rem] whitespace-nowrap link-underline"
    >
      {other === "ml" ? "മലയാളം" : "English"}
    </Link>
  );
}
