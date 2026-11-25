import type { Dictionary } from "@/i18n/dictionaries";
import { formatPrice } from "./format";

export type OrderLine = { title: string; edition?: string | null; price: number; qty: number };

/** Digits only, e.g. "+91 94472 62817" → "919447262817". */
export const waDigits = (n: string) => n.replace(/\D/g, "");

/** "+91 94472 62817" style for display. */
export function displayPhone(n: string) {
  const d = waDigits(n);
  if (d.length === 12 && d.startsWith("91")) return `+91 ${d.slice(2, 7)} ${d.slice(7)}`;
  return `+${d}`;
}

export const waLink = (number: string, text: string) =>
  `https://wa.me/${waDigits(number)}?text=${encodeURIComponent(text)}`;

export function orderMessage(t: Dictionary, lines: OrderLine[]) {
  const rows = lines.map((l, i) => {
    const name = l.edition ? `${l.title} (${l.edition})` : l.title;
    return `${i + 1}. ${name} x ${l.qty} = ${formatPrice(l.price * l.qty)}`;
  });
  const total = lines.reduce((s, l) => s + l.price * l.qty, 0);
  return [t.whatsapp.greeting, ...rows, `${t.whatsapp.total}: ${formatPrice(total)}`].join("\n");
}
