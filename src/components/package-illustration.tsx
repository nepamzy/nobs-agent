// The banner shown at the top of each package card on /pricing. One image per
// package in public/packages/, named after the package (see slugOf below).
// Plain <img>: they are static, already compressed WebP files.

function slugOf(name: string) {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
}

export function PackageIllustration({ name }: { name: string }) {
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/packages/${slugOf(name)}.webp`}
      alt={name}
      width={1280}
      height={720}
      loading="lazy"
      className="block h-auto w-full rounded-xl border border-white/10"
    />
  );
}
