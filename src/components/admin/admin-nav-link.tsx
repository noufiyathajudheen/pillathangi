"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNavLink({ href, label }: { href: string; label: string }) {
  const pathname = usePathname() ?? "";
  const active = href === "/admin" ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`flex min-h-10 items-center border-l-2 px-4 pt-1 whitespace-nowrap transition-colors ${active ? "border-ink bg-paper font-medium text-ink" : "border-transparent text-ink-2 hover:bg-paper-3 hover:text-ink"}`}
    >
      {label}
    </Link>
  );
}
