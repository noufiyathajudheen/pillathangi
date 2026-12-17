"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Header link: the open section is set in ink with a 2px rule under it. */
export function NavLink({ href, children, exact = false }: { href: string; children: ReactNode; exact?: boolean }) {
  const pathname = usePathname() ?? "";
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-11 items-center pt-1 text-[0.9375rem] whitespace-nowrap transition-colors after:absolute after:inset-x-0 after:bottom-1 after:h-0.5 after:bg-ink lg:text-base ${active ? "text-ink after:opacity-100" : "text-muted after:opacity-0 hover:text-ink"}`}
    >
      {children}
    </Link>
  );
}
