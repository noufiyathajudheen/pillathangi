"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { Locale } from "@/lib/types";

/** Swaps the first path segment between /ml and /en, keeping the rest of the path. */
export function LanguageSwitch({ locale }: { locale: Locale }) {
  const pathname = usePathname() ?? `/${locale}`;
  const to = (l: Locale) => pathname.replace(/^\/(ml|en)(?=\/|$)/, `/${l}`);
  const cls = (l: Locale) => (locale === l ? "text-ink underline underline-offset-4" : "text-muted hover:text-ink");

  return (
    <div className="flex items-center gap-3 text-xs">
      <Link href={to("ml")} lang="ml" aria-current={locale === "ml" ? "true" : undefined} className={cls("ml")}>
        മലയാളം
      </Link>
      <Link href={to("en")} lang="en" aria-current={locale === "en" ? "true" : undefined} className={cls("en")}>
        English
      </Link>
    </div>
  );
}
