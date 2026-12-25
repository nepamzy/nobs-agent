"use client";

import { useState } from "react";
import Image from "next/image";
import { ImageIcon } from "lucide-react";
import { UploadButton } from "@/components/admin/upload-button";
import { isCloudinaryUrl } from "@/lib/is-cloudinary-url";

/** One picture, uploaded or given by its address, sent with the form as `name`. */
export function ImageUpload({
  name,
  label,
  defaultValue,
  folder = "nobs-agent/covers",
}: {
  name: string;
  label: string;
  defaultValue?: string | null;
  folder?: string;
}) {
  const [url, setUrl] = useState(defaultValue ?? "");

  return (
    <div>
      <label htmlFor={`${name}-url`} className="field-label">
        {label}
      </label>
      <input type="hidden" name={name} value={url} />

      <div className="flex items-start gap-4">
        <div className="relative flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-xl border border-edge bg-field">
          {url && isCloudinaryUrl(url) ? (
            <Image src={url} alt="" fill sizes="112px" className="object-contain" />
          ) : url ? (
            // eslint-disable-next-line @next/next/no-img-element -- an address typed by hand can be on any site, which next/image doesn't allow
            <img src={url} alt="" className="h-full w-full object-contain" />
          ) : (
            <ImageIcon size={24} className="text-muted" aria-hidden="true" />
          )}
        </div>

        <div className="grid min-w-0 flex-1 gap-2.5">
          <div className="flex flex-wrap items-start gap-2">
            <UploadButton folder={folder} accept="image/*" onUploaded={setUrl}>
              <ImageIcon size={18} aria-hidden="true" />
              {url ? "Change the picture" : "Upload a picture"}
            </UploadButton>
            {url && (
              <button type="button" onClick={() => setUrl("")} className="btn btn-line btn-sm">
                Remove
              </button>
            )}
          </div>
          <input
            id={`${name}-url`}
            type="text"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            placeholder="Or paste the address of a picture"
            className="input"
          />
        </div>
      </div>
    </div>
  );
}
