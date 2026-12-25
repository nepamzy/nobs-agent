"use client";

import { useState, type ChangeEvent } from "react";
import { CircleCheck, Paperclip } from "lucide-react";
import { useLanguage } from "@/lib/i18n/language-context";
import { uploadFile } from "@/lib/upload-file";

export function ResumeUpload({ onUploaded }: { onUploaded: (url: string) => void }) {
  const { tx } = useLanguage();
  const [uploading, setUploading] = useState(false);
  const [fileName, setFileName] = useState<string | null>(null);
  const [problem, setProblem] = useState<string | null>(null);

  async function choose(event: ChangeEvent<HTMLInputElement>) {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setUploading(true);
    setProblem(null);
    try {
      onUploaded(await uploadFile(file, "/api/cloudinary/sign-resume"));
      setFileName(file.name);
    } catch (error) {
      setProblem(tx(error instanceof Error ? error.message : "The file did not upload. Check your internet and try again."));
    }
    setUploading(false);
    input.value = "";
  }

  return (
    <div>
      <p className="field-label">{tx("Your CV")}</p>
      <label className="btn btn-line btn-sm max-w-full cursor-pointer has-disabled:cursor-wait has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
        {fileName && !uploading ? (
          <CircleCheck size={20} className="shrink-0 text-good" aria-hidden="true" />
        ) : (
          <Paperclip size={20} className="shrink-0" aria-hidden="true" />
        )}
        <span className="truncate">{uploading ? tx("Uploading") : (fileName ?? tx("Choose a file"))}</span>
        <input
          type="file"
          accept=".pdf,.doc,.docx,.odt,.rtf,.txt,image/*"
          onChange={choose}
          disabled={uploading}
          className="sr-only"
        />
      </label>
      <p className="mt-1.5 text-muted">{fileName ? tx("Tap the name to change the file.") : tx("PDF, Word or a clear photo.")}</p>
      {problem && (
        <p role="alert" className="mt-1.5 font-semibold text-bad">
          {problem}
        </p>
      )}
    </div>
  );
}
