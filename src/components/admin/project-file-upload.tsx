"use client";

import { Paperclip } from "lucide-react";
import { UploadButton } from "@/components/admin/upload-button";

/** Adds a contract, a brief or any other file to a project as soon as it is chosen. */
export function ProjectFileUpload({
  projectId,
  addFileAction,
}: {
  projectId: string;
  addFileAction: (formData: FormData) => Promise<void>;
}) {
  return (
    <UploadButton
      folder="nobs-agent/project-files"
      onUploaded={async (url, fileName) => {
        const data = new FormData();
        data.set("projectId", projectId);
        data.set("url", url);
        data.set("fileName", fileName);
        await addFileAction(data);
      }}
    >
      <Paperclip size={18} aria-hidden="true" />
      Add a file
    </UploadButton>
  );
}
