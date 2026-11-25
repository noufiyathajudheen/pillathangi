import { Cormorant_Garamond, Hanken_Grotesk, Noto_Sans_Malayalam, Noto_Serif_Malayalam } from "next/font/google";

export const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

export const notoSerifMl = Noto_Serif_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "500", "600"],
  variable: "--font-noto-serif-ml",
  display: "swap",
});

export const hanken = Hanken_Grotesk({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-hanken",
  display: "swap",
});

export const notoSansMl = Noto_Sans_Malayalam({
  subsets: ["malayalam"],
  weight: ["400", "500", "600"],
  variable: "--font-noto-sans-ml",
  display: "swap",
});

export const fontVariables = [cormorant, notoSerifMl, hanken, notoSansMl].map((f) => f.variable).join(" ");
