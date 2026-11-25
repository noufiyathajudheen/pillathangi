"use client";
import imageCompression from "browser-image-compression";
import { useRef, useState } from "react";
import { browserClient } from "@/lib/supabase/browser";
import { storageUrl } from "@/lib/supabase/env";

type Bucket = "covers" | "book-images" | "events" | "site";

/** Resize to ≤1600px WebP in the browser, then upload straight to Supabase Storage. */
export async function uploadImage(file: File, bucket: Bucket): Promise<string> {
  const compressed = await imageCompression(file, {
    maxWidthOrHeight: 1600,
    maxSizeMB: 0.8,
    fileType: "image/webp",
    useWebWorker: true,
  });
  const name = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.webp`;
  const { error } = await browserClient().storage.from(bucket).upload(name, compressed, {
    contentType: "image/webp",
    cacheControl: "31536000",
  });
  if (error) throw error;
  return `${bucket}/${name}`;
}

export function ImageUpload({
  value,
  onChange,
  bucket,
  label,
  aspect = "aspect-[2/3]",
}: {
  value: string | null;
  onChange: (path: string | null) => void;
  bucket: Bucket;
  label: string;
  aspect?: string;
}) {
  const input = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [drag, setDrag] = useState(false);
  const url = storageUrl(value);

  async function handle(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setError("Please choose an image file.");
    setBusy(true);
    setError(null);
    try {
      onChange(await uploadImage(file, bucket));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div>
      <p className="mb-1 text-xs text-muted">{label}</p>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setDrag(true);
        }}
        onDragLeave={() => setDrag(false)}
        onDrop={(e) => {
          e.preventDefault();
          setDrag(false);
          handle(e.dataTransfer.files[0]);
        }}
        className={`relative ${aspect} w-full overflow-hidden border border-dashed ${drag ? "border-forest bg-forest/5" : "border-line bg-white"}`}
      >
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={url} alt="" className="h-full w-full object-cover" />
        ) : (
          <button type="button" onClick={() => input.current?.click()} className="grid h-full w-full place-items-center p-4 text-center text-xs text-muted">
            {busy ? "Uploading…" : "Drop an image here or click to choose"}
          </button>
        )}
        {busy && url && <div className="absolute inset-0 grid place-items-center bg-white/70 text-xs">Uploading…</div>}
      </div>
      <div className="mt-2 flex gap-3 text-xs">
        <button type="button" onClick={() => input.current?.click()} className="link-underline">
          {url ? "Replace" : "Choose image"}
        </button>
        {url && (
          <button type="button" onClick={() => onChange(null)} className="text-red-700 link-underline">
            Remove
          </button>
        )}
      </div>
      {error && <p className="mt-1 text-xs text-red-700">{error}</p>}
      <input ref={input} type="file" accept="image/*" className="hidden" onChange={(e) => handle(e.target.files?.[0])} />
    </div>
  );
}
