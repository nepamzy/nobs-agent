"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";
import { auth } from "@/auth";
import { NOTICE_PAGES } from "@/lib/data/notice";
import { prisma } from "@/lib/prisma";

const noticeSchema = z
  .object({
    mode: z.enum(["usual", "own", "none"]),
    text: z.string().trim().max(110),
    href: z.enum(NOTICE_PAGES.map((page) => page.href)),
  })
  .refine((notice) => notice.mode !== "own" || notice.text.length > 0, { message: "Write the notice first." });

export async function saveNotice(formData: FormData) {
  const session = await auth();
  if (session?.user.role !== "ADMIN" && session?.user.role !== "STAFF") throw new Error("Not authorized.");
  const updatedBy = session.user.id;
  const notice = noticeSchema.parse(Object.fromEntries(formData));

  await prisma.$transaction([
    ...Object.entries(notice).map(([key, value]) =>
      prisma.siteContent.upsert({
        where: { page_key: { page: "notice", key } },
        create: { page: "notice", key, value, updatedBy },
        update: { value, updatedBy },
      }),
    ),
    prisma.auditLog.create({
      data: { userId: updatedBy, action: "UPDATE", entity: "SiteContent", entityId: "notice" },
    }),
  ]);

  // It is on every page.
  revalidatePath("/", "layout");
}
