"use client";

import { useState, type ChangeEvent } from "react";
import { Paperclip } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { uploadFile } from "@/lib/upload-file";

/** Adds a file to a project or a booking straight after it is chosen. */
export function AttachFile({
  action,
  fields,
}: {
  /** Gets `fields`, `url` and `fileName`. */
  action: (data: FormData) => Promise<void>;
  fields: Record<string, string>;
}) {
  const { tx } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setProblem(null);
    try {
      const data = new FormData();
      for (const [name, value] of Object.entries(fields)) data.set(name, value);
      data.set("url", await uploadFile(file, "/api/cloudinary/sign-client-upload"));
      data.set("fileName", file.name);
      await action(data);
    } catch {
      setProblem("The file did not upload. Check your internet and try again.");
    }
    setUploading(false);
    input.value = "";
  }

  return (
    <div>
      <label className="btn btn-line btn-sm relative w-fit cursor-pointer has-disabled:cursor-wait has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
        <Paperclip size={18} aria-hidden="true" />
        {uploading ? tx("Uploading") : tx("Add a file")}
        <input type="file" className="sr-only" onChange={choose} disabled={uploading} />
      </label>
      {problem && (
        <p role="alert" className="mt-2 font-semibold text-bad">
          {tx(problem)}
        </p>
      )}
    </div>
  );
}
