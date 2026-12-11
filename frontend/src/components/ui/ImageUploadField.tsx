"use client";

import React, { useRef, useState } from "react";
import { ImagePlus, Loader2, Trash2 } from "lucide-react";

interface ImageUploadFieldProps {
  label: string;
  hint?: string;
  value: string;
  onChange: (url: string) => void;
}

function getCookie(name: string): string {
  if (typeof document === "undefined") return "";
  const match = document.cookie
    .split("; ")
    .find((row) => row.startsWith(`${name}=`));
  return match ? decodeURIComponent(match.split("=")[1] ?? "") : "";
}

/**
 * Automatically resizes (max 1400px wide) and compresses any uploaded image
 * to WebP/JPEG in the browser before uploading to Django.
 */
async function compressImage(file: File): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      const maxW = 1400;
      let width = img.naturalWidth || img.width;
      let height = img.naturalHeight || img.height;
      if (width > maxW) {
        height = Math.round((height * maxW) / width);
        width = maxW;
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        reject(new Error("Canvas unavailable"));
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);

      canvas.toBlob(
        (blob) => {
          if (blob) resolve(blob);
          else reject(new Error("Compression failed"));
        },
        "image/jpeg",
        0.82
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(objectUrl);
      reject(new Error("Invalid image file"));
    };
    img.src = objectUrl;
  });
}

export function ImageUploadField({
  label,
  hint = "Optional. Any image size is automatically compressed and optimised for the website.",
  value,
  onChange,
}: ImageUploadFieldProps) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    setUploading(true);

    try {
      const compressed = await compressImage(file);
      const formData = new FormData();
      formData.append("file", compressed, `${file.name.replace(/\.[^.]+$/, "")}.jpg`);

      let csrf = getCookie("csrftoken");
      if (!csrf) {
        await fetch("/api/v1/auth/login/", { credentials: "include" }).catch(() => {});
        csrf = getCookie("csrftoken");
      }

      const res = await fetch("/api/v1/core/admin/upload-image/", {
        method: "POST",
        headers: csrf ? { "X-CSRFToken": csrf } : undefined,
        credentials: "include",
        body: formData,
      });

      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.url) {
        setError(data?.detail || "Could not upload image. Please try another file.");
        return;
      }
      onChange(String(data.url));
    } catch {
      setError("Could not process or upload this image.");
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  return (
    <div className="space-y-2">
      <label className="block text-sm font-medium text-ink">{label}</label>
      <p className="text-xs text-muted">{hint}</p>

      <div className="flex flex-wrap items-center gap-3">
        <input
          ref={inputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp,image/gif"
          onChange={handleFileSelect}
          className="hidden"
        />
        <button
          type="button"
          disabled={uploading}
          onClick={() => inputRef.current?.click()}
          className="inline-flex items-center gap-2 rounded-md border border-brand-primary bg-surface px-3.5 py-2 text-xs font-semibold text-brand-primary transition-colors hover:bg-surface-soft disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="h-3.5 w-3.5 animate-spin" />
              <span>Compressing &amp; uploading...</span>
            </>
          ) : (
            <>
              <ImagePlus className="h-3.5 w-3.5" />
              <span>{value ? "Replace Picture" : "Upload Picture"}</span>
            </>
          )}
        </button>

        {value ? (
          <button
            type="button"
            onClick={() => onChange("")}
            className="inline-flex items-center gap-1 rounded-md border border-border px-3 py-2 text-xs font-medium text-[#B91C1C] hover:bg-[#FEE2E2]"
          >
            <Trash2 className="h-3.5 w-3.5" />
            <span>Remove</span>
          </button>
        ) : null}
      </div>

      {error ? (
        <p role="alert" className="text-xs font-medium text-[#B91C1C]">
          {error}
        </p>
      ) : null}

      {value ? (
        <div className="aspect-[16/9] max-w-xs overflow-hidden rounded-lg border border-border bg-white">
          <img
            src={value}
            alt="Uploaded preview"
            className="h-full w-full object-cover"
          />
        </div>
      ) : null}
    </div>
  );
}
