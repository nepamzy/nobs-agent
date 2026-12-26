import type { Metadata } from "next";
import { projectScreen } from "@/lib/data/project-screens";
import { packageSlug } from "@/lib/package-slug";

type Picture = { url: string; alt: string; width?: number; height?: number };

// The pictures below are JPGs on purpose: WhatsApp and some others don't
// preview WebP.
const ours = (file: string, alt: string): Picture => ({ url: `/share/${file}.jpg`, alt, width: 1200, height: 630 });

export const sitePicture = ours("nobs-agent", "NOBS AGENT. A website that takes the order, the payment and the stress.");
export const packagesPicture = ours("packages", "NOBS AGENT packages for schools, restaurants, shops, hotels and more.");
export const workPicture = ours("our-work", "Projects NOBS AGENT built or worked on.");

/** What search engines and link previews show for a public page. */
export function pageMeta({
  title,
  description,
  path,
  picture = sitePicture,
}: {
  title: string;
  description: string;
  path: string;
  /** null when the page draws its own in an opengraph-image file. */
  picture?: Picture | null;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      siteName: "NOBS AGENT",
      type: "website",
      locale: "en_NG",
      ...(picture && { images: [picture] }),
    },
  };
}

/** The poster of a package as a picture to share. */
export function posterToShare(name: string): Picture {
  return { url: `/share/${packageSlug(name)}.jpg`, alt: `NOBS AGENT: ${name}`, width: 1200, height: 670 };
}

/** A project's picture to share: its website where we have one, else its cover, whole and on white. */
export function projectToShare(project: { slug: string; title: string; coverImage: string }): Picture | undefined {
  if (projectScreen(project)) return ours(project.slug, project.title);
  // A picture kept on this site is already the right size.
  if (project.coverImage.startsWith("/")) return { url: project.coverImage, alt: project.title, width: 1200, height: 630 };
  const [host, file] = project.coverImage.split("/image/upload/");
  if (!file) return undefined;
  const url = `${host}/image/upload/c_pad,b_white,w_1200,h_630/f_jpg,q_auto/${file}`;
  return { url, alt: project.title, width: 1200, height: 630 };
}
