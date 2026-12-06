"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";

/** Header link on the green masthead; the open section is lettered in foil with a hairline under it. */
export function NavLink({ href, children, exact = false }: { href: string; children: ReactNode; exact?: boolean }) {
  const pathname = usePathname() ?? "";
  const active = exact ? pathname === href : pathname === href || pathname.startsWith(`${href}/`);
  return (
    <Link
      href={href}
      aria-current={active ? "page" : undefined}
      className={`relative flex min-h-11 items-center pt-1 whitespace-nowrap after:absolute after:inset-x-0 after:bottom-0.5 after:h-px after:origin-left after:bg-gold-light after:transition-transform after:duration-300 after:ease-weave hover:after:scale-x-100 lg:text-base xl:text-lg ${active ? "text-gold-light after:scale-x-100" : "text-mist hover:text-white after:scale-x-0"}`}
    >
      {children}
    </Link>
  );
}
