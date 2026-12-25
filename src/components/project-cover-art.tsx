// Stands in until a project has a picture: its industry on one of the brand
// colours, always the same colour for the same project.

const tones = ["on-lilac", "on-brand", "on-blaze"];

function pick(slug: string) {
  let h = 0;
  for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) >>> 0;
  return tones[h % tones.length];
}

export function ProjectCoverArt({
  slug,
  industry,
  className = "",
}: {
  slug: string;
  industry: string;
  className?: string;
}) {
  return (
    <span className={`flex items-end overflow-hidden rounded-2xl p-4 ${pick(slug)} ${className}`}>
      <span className="line-clamp-3 font-bold">{industry}</span>
    </span>
  );
}
