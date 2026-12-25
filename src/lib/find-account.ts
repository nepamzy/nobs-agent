import { prisma } from "@/lib/prisma";

/**
 * The account with this email, whatever the capitals: phones like to start
 * with one, and "Ada@example.com" is the same mailbox as "ada@example.com".
 */
export async function findAccountId(email: string): Promise<string | null> {
  const exact = await prisma.user.findUnique({ where: { email }, select: { id: true } });
  if (exact) return exact.id;
  const similar = await prisma.user.findMany({
    where: { email: { equals: email, mode: "insensitive" } },
    select: { id: true, email: true },
    take: 20,
  });
  // The database reads _ and % in this kind of search as "any character".
  return similar.find((user) => user.email.toLowerCase() === email.toLowerCase())?.id ?? null;
}
