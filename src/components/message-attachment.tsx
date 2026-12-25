import { Download, FileText } from "lucide-react";
import { toDownloadUrl } from "@/lib/cloudinary-download";
import { T } from "@/lib/i18n/language-context";

const isImage = (name: string) => /\.(jpe?g|png|gif|webp)$/i.test(name);
const isVideo = (name: string) => /\.(mp4|mov|webm|avi)$/i.test(name);

/** A file somebody sent with a message. */
export function MessageAttachment({ url, name }: { url: string; name: string }) {
  const downloadUrl = toDownloadUrl(url, name);

  if (!isImage(name) && !isVideo(name)) {
    return (
      <a href={downloadUrl} className="link mt-2 flex w-fit max-w-full min-h-11 items-center gap-2">
        <FileText size={18} className="shrink-0" aria-hidden="true" />
        <span className="truncate">{name}</span>
      </a>
    );
  }

  return (
    <div className="mt-2">
      {isImage(name) ? (
        <a href={url} target="_blank" rel="noopener noreferrer" className="block w-fit">
          {/* eslint-disable-next-line @next/next/no-img-element -- remote Cloudinary URL, size varies per upload */}
          <img src={url} alt={name} className="max-h-56 rounded-xl border border-line object-contain" />
        </a>
      ) : (
        <video controls className="max-h-56 rounded-xl border border-line">
          <source src={url} />
        </video>
      )}
      <a href={downloadUrl} className="link inline-flex min-h-11 items-center gap-2">
        <Download size={16} aria-hidden="true" />
        <T>Download</T>
      </a>
    </div>
  );
}
