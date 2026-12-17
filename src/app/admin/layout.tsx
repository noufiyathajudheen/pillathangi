import type { Metadata } from "next";
import "../globals.css";
import { fontVariables } from "../fonts";

export const metadata: Metadata = {
  title: { default: "Admin · Pillathaangi", template: "%s · Admin · Pillathaangi" },
  robots: { index: false, follow: false },
};

/** Separate root layout for the admin area (English UI, no shop chrome). */
export default function AdminRootLayout({ children }: LayoutProps<"/admin">) {
  return (
    <html lang="en" className={`${fontVariables} overflow-x-clip`} suppressHydrationWarning>
      <body className="min-h-dvh overflow-x-clip bg-paper text-base antialiased">{children}</body>
    </html>
  );
}
