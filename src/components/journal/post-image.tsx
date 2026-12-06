"use client";
import { useState } from "react";

/** Blogger-hosted image: plain <img> avoids proxying hundreds of remote sizes. Removes itself if it fails to load. */
export function PostImage({ src, className }: { src: string; className: string }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div className={`overflow-hidden bg-panel ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt="" loading="lazy" onError={() => setFailed(true)} className="h-full w-full object-cover" />
    </div>
  );
}
