import { packageSlug } from "@/lib/package-slug";

// One poster per package in public/posters, named after the package, in two
// widths: 1376 and 720 pixels. Always next to the package's name, so there is
// no alt text to repeat. Plain <img>: they are static, already compressed
// WebP files.
export function PackageIllustration({
  name,
  sizes = "(min-width: 1024px) 38rem, (min-width: 640px) 48vw, 88vw",
  className = "",
  first = false,
}: {
  name: string;
  /** How wide the picture is shown, so phones load the small file. */
  sizes?: string;
  className?: string;
  /** Loads it at once: only for a poster at the top of the page. */
  first?: boolean;
}) {
  const file = `/posters/${packageSlug(name)}`;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`${file}.webp`}
      srcSet={`${file}-small.webp 720w, ${file}.webp 1376w`}
      sizes={sizes}
      alt=""
      width={1376}
      height={768}
      loading={first ? "eager" : "lazy"}
      fetchPriority={first ? "high" : undefined}
      decoding="async"
      className={`block h-auto w-full ${className}`}
    />
  );
}
