import { Manjari, Noto_Serif_Malayalam } from "next/font/google";

/**
 * Folio Edition type: a book serif for titles and headings, Manjari for running text and controls.
 * Both keep traditional Malayalam orthography and carry matching Latin.
 */
export const manjari = Manjari({
  subsets: ["latin", "latin-ext", "malayalam"],
  weight: ["400", "700"],
  variable: "--font-manjari",
  display: "swap",
});

export const serif = Noto_Serif_Malayalam({
  subsets: ["latin", "latin-ext", "malayalam"],
  weight: ["300", "400", "500"],
  variable: "--font-serif-ml",
  display: "swap",
});

export const fontVariables = `${manjari.variable} ${serif.variable}`;
