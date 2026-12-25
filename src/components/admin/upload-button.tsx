"use client";

import { useState, type ChangeEvent, type ReactNode } from "react";
import { uploadFile } from "@/lib/upload-file";

/** A button that uploads the chosen files and hands back their addresses, one by one. */
export function UploadButton({
  children,
  folder,
  accept,
  multiple,
  onUploaded,
}: {
  children: ReactNode;
  folder: string;
  accept?: string;
  multiple?: boolean;
  onUploaded: (url: string, fileName: string) => void | Promise<void>;
}) {
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const files = Array.from(input.files ?? []);
    if (files.length === 0) return;
    setUploading(true);
    setProblem(null);
    try {
      for (const file of files) {
        await onUploaded(await uploadFile(file, "/api/cloudinary/sign", folder), file.name);
      }
    } catch (error) {
      setProblem(error instanceof Error ? error.message : "The file did not upload. Try again.");
    }
    setUploading(false);
    input.value = "";
  }

  return (
    <div>
      <label className="btn btn-line btn-sm relative w-fit cursor-pointer has-disabled:cursor-wait has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
        {uploading ? "Uploading" : children}
        <input
          type="file"
          accept={accept}
          multiple={multiple}
          className="sr-only"
          onChange={choose}
          disabled={uploading}
        />
      </label>
      {problem && (
        <p role="alert" className="mt-2 font-semibold text-bad">
          {problem}
        </p>
      )}
    </div>
  );
}
