import Image from "next/image";
import { ProjectCoverArt } from "@/components/project-cover-art";
import { isCloudinaryUrl } from "@/lib/is-cloudinary-url";

// An uploaded project picture, always shown whole. Logos and posters are made
// for a white background, so the frame around them is white in both themes.
export function ProjectCover({
  slug,
  industry,
  coverImage,
  alt = "",
  className = "",
  sizes = "(max-width: 640px) 100vw, 50vw",
}: {
  slug: string;
  industry: string;
  coverImage?: string;
  /** Leave empty when the project's name is right beside the picture. */
  alt?: string;
  className?: string;
  sizes?: string;
}) {
  if (coverImage && isCloudinaryUrl(coverImage)) {
    return (
      <span className={`frame relative block ${className}`}>
        <Image src={coverImage} alt={alt} fill sizes={sizes} className="object-contain" />
      </span>
    );
  }

  if (coverImage) {
    return (
      // eslint-disable-next-line @next/next/no-img-element -- manually pasted URL, host not known ahead of time so next/image can't optimize it
      <img src={coverImage} alt={alt} loading="lazy" className={`frame object-contain ${className}`} />
    );
  }

  return <ProjectCoverArt slug={slug} industry={industry} className={className} />;
}
