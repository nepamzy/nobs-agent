"use client";

import { useState, type ChangeEvent } from "react";
import { FileText, Paperclip, X } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { uploadFile } from "@/lib/upload-file";

/** One file with a message. The form around it gets attachmentUrl and attachmentName. */
export function MessageAttachmentInput({
  signEndpoint = "/api/cloudinary/sign-client-upload",
}: {
  signEndpoint?: string;
}) {
  const { tx } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [attached, setAttached] = useState<{ url: string; name: string } | null>(null);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setProblem(null);
    try {
      setAttached({ url: await uploadFile(file, signEndpoint), name: file.name });
    } catch (error) {
      setProblem(tx(error instanceof Error ? error.message : "The file did not upload. Check your internet and try again."));
    }
    setUploading(false);
    input.value = "";
  }

  return (
    <div className="mb-3">
      {attached ? (
        <div className="flex max-w-full items-center gap-2">
          <input type="hidden" name="attachmentUrl" value={attached.url} />
          <input type="hidden" name="attachmentName" value={attached.name} />
          <FileText size={18} className="shrink-0 text-accent" aria-hidden="true" />
          <span className="truncate font-semibold">{attached.name}</span>
          <button
            type="button"
            onClick={() => setAttached(null)}
            aria-label={tx("Remove the file")}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full hover:bg-field-strong"
          >
            <X size={18} />
          </button>
        </div>
      ) : (
        <label className="inline-flex min-h-11 cursor-pointer items-center gap-2 font-semibold text-accent hover:underline has-disabled:cursor-wait has-focus-visible:outline-3 has-focus-visible:outline-accent">
          <Paperclip size={18} aria-hidden="true" />
          {uploading ? tx("Uploading") : tx("Add a file")}
          <input type="file" className="sr-only" onChange={choose} disabled={uploading} />
        </label>
      )}
      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {problem}
        </p>
      )}
    </div>
  );
}
