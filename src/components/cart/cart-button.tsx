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
    <button type="button" onClick={() => setOpen(true)} className="flex items-center gap-1.5 text-sm hover:text-forest" aria-label={`${label} (${n})`}>
      <IconBag width={18} height={18} />
      <span>{label}</span>
      {n > 0 && <span className="min-w-5 rounded-full bg-forest px-1.5 text-center text-xs leading-5 text-white">{n}</span>}
    </button>
  );
}
