"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon, X } from "lucide-react";
import { UploadButton } from "@/components/admin/upload-button";

/** The extra pictures of a project, sent with its form as `gallery`. */
export function GalleryUpload({ defaultValues = [] }: { defaultValues?: string[] }) {
  const [urls, setUrls] = useState(defaultValues);

  return (
    <fieldset>
      <legend className="field-label">More pictures</legend>
      {urls.length > 0 && (
        <ul className="mb-3 grid grid-cols-3 gap-2 sm:grid-cols-5">
          {urls.map((url, i) => (
            <li key={url} className="relative aspect-square overflow-hidden rounded-xl border border-edge bg-white">
              <input type="hidden" name="gallery" value={url} />
              <Image src={url} alt="" fill sizes="(max-width: 640px) 33vw, 16vw" className="object-contain" />
              <button
                type="button"
                onClick={() => setUrls((all) => all.filter((other) => other !== url))}
                className="absolute end-0 top-0 flex h-11 w-11 items-start justify-end p-1.5"
                aria-label={`Remove picture ${i + 1}`}
              >
                <span className="flex h-7 w-7 items-center justify-center rounded-full bg-brand text-on-brand">
                  <X size={16} aria-hidden="true" />
                </span>
              </button>
            </li>
          ))}
        </ul>
      )}
      <UploadButton
        folder="nobs-agent/gallery"
        accept="image/*"
        multiple
        onUploaded={(url) => setUrls((all) => [...all, url])}
      >
        <ImageIcon size={18} aria-hidden="true" />
        Add pictures
      </UploadButton>
    </fieldset>
  );
}
