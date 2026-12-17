import { Libre_Franklin, Noto_Serif_Malayalam, Spectral, Zilla_Slab } from "next/font/google";

/**
 * Newsprint type: a blunt Zilla Slab for heads, the Spectral book serif for reading,
 * Libre Franklin only for prices and counts. Noto Serif Malayalam sets every Malayalam
 * character in all three roles (the Latin faces carry no Malayalam, so the browser falls through to it).
 */
export const zilla = Zilla_Slab({
  subsets: ["latin", "latin-ext"],
  weight: ["700"],
  variable: "--font-zilla",
  display: "swap",
});

export const spectral = Spectral({
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500"],
  style: ["normal", "italic"],
  variable: "--font-spectral",
  display: "swap",
});

export const franklin = Libre_Franklin({
  subsets: ["latin"],
  weight: ["500"],
  variable: "--font-franklin",
  display: "swap",
});

export const malayalam = Noto_Serif_Malayalam({
  subsets: ["malayalam", "latin"],
  weight: ["400", "500", "700"],
  variable: "--font-ml",
  display: "swap",
});

export const fontVariables = `${zilla.variable} ${spectral.variable} ${franklin.variable} ${malayalam.variable}`;
