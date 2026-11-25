"use client";
import { useState } from "react";
import { IconWhatsApp } from "@/components/icons";
import type { Locale } from "@/lib/types";

export function ShareButtons({ url, title, locale }: { url: string; title: string; locale: Locale }) {
  const [copied, setCopied] = useState(false);
  const ml = locale === "ml";
  const text = encodeURIComponent(`${title}\n${url}`);

  return (
    <div className="flex flex-wrap items-center gap-2 text-sm">
      <span className="mr-1 text-xs text-muted">{ml ? "പങ്കിടുക" : "Share"}</span>
      <a href={`https://wa.me/?text=${text}`} target="_blank" rel="noopener" className="btn btn-outline min-h-0 px-3 py-1.5">
        <IconWhatsApp width={16} height={16} className="text-whatsapp" />
        WhatsApp
      </a>
      <a
        href={`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`}
        target="_blank"
        rel="noopener"
        className="btn btn-outline min-h-0 px-3 py-1.5"
      >
        Facebook
      </a>
      <button
        type="button"
        className="btn btn-outline min-h-0 px-3 py-1.5"
        onClick={async () => {
          try {
            await navigator.clipboard.writeText(url);
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
          } catch {
            /* clipboard blocked */
          }
        }}
      >
        {copied ? (ml ? "പകർത്തി" : "Copied") : ml ? "ലിങ്ക് പകർത്തുക" : "Copy link"}
      </button>
    </div>
  );
}
