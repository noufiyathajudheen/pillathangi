"use client";
import { usePathname } from "next/navigation";
import { IconSearch } from "@/components/icons";

/** The header's search field; it steps aside on the books page, whose own search box filters as you type. */
export function HeaderSearch({ action, label, placeholder }: { action: string; label: string; placeholder: string }) {
  const pathname = usePathname() ?? "";
  if (pathname === action) return null;
  return (
    <form action={action} role="search" className="hidden min-[90rem]:block">
      <label className="flex h-10 w-56 items-center gap-2 border border-field bg-paper px-3 transition-colors focus-within:border-focus focus-within:outline-2 focus-within:outline-focus hover:border-ink">
        <IconSearch className="shrink-0 text-muted" width={18} height={18} />
        <span className="sr-only">{label}</span>
        <input name="q" type="search" placeholder={placeholder} className="w-full min-w-0 bg-transparent pt-1 text-[0.9375rem] outline-none" />
      </label>
    </form>
  );
}
