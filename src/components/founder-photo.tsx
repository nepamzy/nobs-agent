import Image from "next/image";
import { isCloudinaryUrl } from "@/lib/is-cloudinary-url";

/** The founder's photo, large and never cropped. */
export function FounderPhoto({ url, name, className = "" }: { url: string | null; name: string; className?: string }) {
  if (!url) return null;
  return (
    <div className={`relative aspect-[3/4] w-full overflow-hidden rounded-3xl bg-field ${className}`}>
      {isCloudinaryUrl(url) ? (
        <Image src={url} alt={name} fill sizes="(max-width: 1024px) 100vw, 30rem" className="object-contain" />
      ) : (
        // eslint-disable-next-line @next/next/no-img-element -- manually pasted URL, host not known ahead of time so next/image can't optimize it
        <img src={url} alt={name} loading="lazy" className="h-full w-full object-contain" />
      )}
    </div>
  );
}
