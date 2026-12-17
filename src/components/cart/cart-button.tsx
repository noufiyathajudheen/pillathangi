"use client";
import { useHydrated } from "@/lib/use-hydrated";
import { cartCount, useCart } from "@/stores/cart";
import { IconBag } from "@/components/icons";

/** Header cart button. Count renders after mount (cart lives in localStorage). */
export function CartButton({ label }: { label: string }) {
  const items = useCart((s) => s.items);
  const setOpen = useCart((s) => s.setOpen);
  const mounted = useHydrated();
  const n = mounted ? cartCount(items) : 0;

  return (
    <button
      type="button"
      onClick={() => setOpen(true)}
      className="flex min-h-11 items-center gap-2 whitespace-nowrap text-ink transition-colors hover:text-accent"
      aria-label={`${label} (${n})`}
    >
      <IconBag width={20} height={20} />
      <span className="hidden pt-1 xl:inline">{label}</span>
      {n > 0 && (
        <span className="agate min-w-6 bg-accent px-1.5 pt-0.5 text-center text-sm leading-[1.375rem] text-accent-ink">{n}</span>
      )}
    </button>
  );
}
