// What clients said, from the database. Only what we approved in
// /admin/testimonials. No samples: made-up clients would be misleading.

import { readOr } from "@/lib/data/read";
import { prisma } from "@/lib/prisma";

export type TestimonialRecord = {
  id: string;
  clientId: string;
  quote: string;
  authorName: string;
  authorRole: string;
  rating: number;
  featured: boolean;
};

export async function getTestimonials(): Promise<TestimonialRecord[]> {
  return readOr([], async () => {
    const rows = await prisma.testimonial.findMany({
      where: { approved: true },
      orderBy: { createdAt: "desc" },
      include: { client: true },
    });
    return rows.map((t) => ({
      id: t.id,
      clientId: t.clientId,
      quote: t.quote,
      authorName: t.client?.name ?? "Client",
      authorRole: t.client?.organization ?? "",
      rating: t.rating,
      featured: t.featured,
    }));
  });
}
