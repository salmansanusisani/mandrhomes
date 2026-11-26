"use client";

import Image from "next/image";
import { useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { ImagePlus, Loader2, RefreshCw, Trash2, Upload } from "lucide-react";

const MAX_FILE_BYTES = 8 * 1024 * 1024;

export function HeroImageField({
  name,
  defaultValue,
  error,
}: {
  name: string;
  defaultValue?: string;
  error?: string;
}) {
  const [image, setImage] = useState(defaultValue ?? "");
  const [uploading, setUploading] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  async function uploadFile(file: File | undefined) {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setLocalError("Choose an image file such as JPG, PNG, WebP or AVIF.");
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setLocalError(`${file.name} is larger than 8MB.`);
      return;
    }

    setUploading(true);
    setLocalError(null);
    try {
      const body = new FormData();
      body.append("files", file);
      const response = await fetch("/api/admin/hero-images", { method: "POST", body });
      const result = (await response.json().catch(() => ({}))) as { urls?: string[]; error?: string };
      if (!response.ok || !result.urls?.length) {
        throw new Error(result.error || "Could not upload the image.");
      }
      setImage(result.urls[0]);
    } catch (uploadError) {
      setLocalError(uploadError instanceof Error ? uploadError.message : "Could not upload the image.");
    } finally {
      setUploading(false);
    }
  }

  function handleSelection(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    void uploadFile(file);
  }

  function handleDrop(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    setDragging(false);
    void uploadFile(event.dataTransfer.files[0]);
  }

  const shownError = localError ?? error;

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-2">
        <label className="label mb-0">Slide image</label>
        {image && <span className="text-[11px] text-muted">Image added</span>}
      </div>

      <input type="hidden" name={name} value={image} />

      <div
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={(event) => {
          if (event.currentTarget.contains(event.relatedTarget as Node | null)) return;
          setDragging(false);
        }}
        onDrop={handleDrop}
        className={`mt-2 overflow-hidden rounded-2xl border transition ${
          dragging ? "border-brand bg-brand-soft/60" : "border-sand-strong bg-cream/50"
        }`}
      >
        {image ? (
          <div className="relative aspect-[16/9] bg-sand">
            <Image
              src={image}
              alt="Selected hero image preview"
              fill
              sizes="(min-width: 768px) 640px, 100vw"
              className="object-cover"
            />
            {uploading && (
              <div className="absolute inset-0 grid place-items-center bg-brand-dark/45">
                <Loader2 className="h-7 w-7 animate-spin text-white" />
              </div>
            )}
            <div className="absolute inset-x-0 bottom-0 flex items-center justify-end gap-2 bg-gradient-to-t from-brand-dark/80 to-transparent p-3">
              <button
                type="button"
                disabled={uploading}
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-full bg-white/95 px-3 py-1.5 text-xs font-semibold text-brand-dark shadow-sm transition hover:bg-white disabled:opacity-60"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Replace
              </button>
              <button
                type="button"
                disabled={uploading}
                onClick={() => setImage("")}
                className="inline-flex items-center gap-1.5 rounded-full bg-brand-dark/70 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-600 disabled:opacity-60"
              >
                <Trash2 className="h-3.5 w-3.5" /> Remove
              </button>
            </div>
          </div>
        ) : (
          <div className="flex aspect-[16/9] flex-col items-center justify-center gap-3 px-5 py-8 text-center">
            <span className="grid h-12 w-12 place-items-center rounded-full bg-white text-brand shadow-sm">
              {uploading ? <Loader2 className="h-5 w-5 animate-spin" /> : <ImagePlus className="h-5 w-5" />}
            </span>
            <div>
              <p className="text-sm font-semibold">{uploading ? "Uploading image…" : "Add a photo from your device"}</p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">
                Drag and drop a landscape photo here, or choose a file. JPG, PNG, WebP or AVIF · up to 8MB.
              </p>
            </div>
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="btn-outline btn-sm"
            >
              <Upload className="h-3.5 w-3.5" /> Choose from device
            </button>
          </div>
        )}
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/avif,image/heic,image/heif"
          className="sr-only"
          onChange={handleSelection}
        />
      </div>

      {shownError && <p className="mt-2 text-xs text-rose-600">{shownError}</p>}
      <p className="mt-2 text-[11px] text-muted">
        Use a wide landscape image, ideally 1600×900 or larger. The image is resized automatically.
      </p>
    </div>
  );
}
