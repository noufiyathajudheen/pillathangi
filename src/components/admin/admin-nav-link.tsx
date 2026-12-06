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
      className={`flex min-h-11 items-center px-4 pt-1 whitespace-nowrap transition-colors ${active ? "bg-white text-forest-deep shadow-[inset_0_-3px_0_var(--color-gold)]" : "text-white hover:bg-forest"}`}
    >
      {label}
    </Link>
  );
}
