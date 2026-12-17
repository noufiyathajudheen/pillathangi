"use client";
import { useState } from "react";

/** Blogger-hosted image: plain <img> avoids proxying hundreds of remote sizes. Removes itself if it fails to load. */
export function PostImage({ src, className, priority = false }: { src: string; className: string; priority?: boolean }) {
  const [failed, setFailed] = useState(false);
  if (failed) return null;
  return (
    <div className={`overflow-hidden border border-rule bg-paper-2 ${className}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={src}
        alt=""
        loading={priority ? "eager" : "lazy"}
        fetchPriority={priority ? "high" : undefined}
        onError={() => setFailed(true)}
        className="h-full w-full object-cover"
      />
    </div>
  );
}
