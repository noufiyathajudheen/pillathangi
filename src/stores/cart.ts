"use client";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

export type CartItem = {
  editionId: string;
  bookSlug: string;
  title_ml: string;
  title_en: string | null;
  label_ml: string | null;
  label_en: string | null;
  price: number;
  qty: number;
  cover: string | null;
};

type CartState = {
  items: CartItem[];
  open: boolean;
  /** Set when reprice() changed something; cleared when the drawer closes. */
  repriced: boolean;
  add: (item: Omit<CartItem, "qty">, qty?: number) => void;
  setQty: (editionId: string, qty: number) => void;
  remove: (editionId: string) => void;
  clear: () => void;
  /** Replace stored prices with current ones; drops editions that no longer exist. */
  reprice: (prices: Record<string, number>) => boolean;
  setOpen: (open: boolean) => void;
};

const MAX_QTY = 99;

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      items: [],
      open: false,
      repriced: false,
      add: (item, qty = 1) =>
        set((s) => {
          const existing = s.items.find((i) => i.editionId === item.editionId);
          const items = existing
            ? s.items.map((i) =>
                i.editionId === item.editionId ? { ...i, ...item, qty: Math.min(MAX_QTY, i.qty + qty) } : i,
              )
            : [...s.items, { ...item, qty: Math.min(MAX_QTY, qty) }];
          return { items };
        }),
      setQty: (editionId, qty) =>
        set((s) => ({
          items:
            qty <= 0
              ? s.items.filter((i) => i.editionId !== editionId)
              : s.items.map((i) => (i.editionId === editionId ? { ...i, qty: Math.min(MAX_QTY, qty) } : i)),
        })),
      remove: (editionId) => set((s) => ({ items: s.items.filter((i) => i.editionId !== editionId) })),
      clear: () => set({ items: [] }),
      reprice: (prices) => {
        let changed = false;
        const items = get().items.flatMap((i) => {
          const p = prices[i.editionId];
          if (p === undefined) {
            changed = true;
            return [];
          }
          if (p !== i.price) changed = true;
          return [{ ...i, price: p }];
        });
        if (changed) set({ items, repriced: true });
        return changed;
      },
      setOpen: (open) => set(open ? { open } : { open, repriced: false }),
    }),
    {
      name: "pillathaangi-cart",
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
    },
  ),
);

export const cartCount = (items: CartItem[]) => items.reduce((s, i) => s + i.qty, 0);
export const cartTotal = (items: CartItem[]) => items.reduce((s, i) => s + i.qty * i.price, 0);
