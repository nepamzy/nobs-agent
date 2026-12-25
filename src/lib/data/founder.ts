// The founder's name, photo and links, edited in /admin/founder.

import { readOr } from "@/lib/data/read";
import { prisma } from "@/lib/prisma";

export type Founder = {
  name: string;
  photoUrl: string | null;
  githubUrl: string | null;
  linkedinUrl: string | null;
};

// Used until something is saved in /admin/founder.
const fallbackFounder: Founder = {
  name: "Nobert Agu",
  photoUrl: null,
  githubUrl: "https://github.com/nepamzy",
  linkedinUrl: null,
};

export async function getFounder(): Promise<Founder> {
  return readOr(
    fallbackFounder,
    async () =>
      (await prisma.founder.findFirst({
        select: { name: true, photoUrl: true, githubUrl: true, linkedinUrl: true },
      })) ?? fallbackFounder,
  );
}
