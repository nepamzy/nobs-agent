import Image from "next/image";
import { ProjectCover } from "@/components/project-cover";
import { projectScreen } from "@/lib/data/project-screens";

/** A project's picture at one size everywhere. Uploaded covers are never cropped. */
export function ProjectPicture({
  project,
  sizes,
  alt = "",
  priority = false,
}: {
  project: { slug: string; industry: string; coverImage?: string };
  sizes: string;
  alt?: string;
  priority?: boolean;
}) {
  const screen = projectScreen(project);
  if (!screen) {
    return (
      <ProjectCover
        slug={project.slug}
        industry={project.industry}
        coverImage={project.coverImage}
        alt={alt}
        sizes={sizes}
        className="aspect-[40/21] w-full"
      />
    );
  }
  return (
    <span className="relative block aspect-[40/21] w-full overflow-hidden rounded-2xl border border-line">
      <Image src={screen.src} alt={alt} fill sizes={sizes} preload={priority} className="object-cover object-top" />
    </span>
  );
}
