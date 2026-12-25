import { NextRequest, NextResponse, after } from "next/server";
import { z } from "zod";
import { rateLimit } from "@/lib/rate-limit";
import { prisma } from "@/lib/prisma";
import { auth } from "@/auth";
import { notifyAdminsPush } from "@/lib/push";
import { sendToFlowmint } from "@/lib/flowmint";
import { notifyStudio } from "@/lib/studio-email";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Write your name.").max(100, "That name is too long."),
  email: z.string().trim().email("Enter an email address we can reply to."),
  company: z.string().trim().max(150, "That company name is too long.").optional().or(z.literal("")),
  message: z
    .string()
    .trim()
    .min(10, "Tell us a little more, at least a sentence.")
    .max(5000, "That message is too long. Keep it under 5,000 characters."),
  // Hidden on the page, so only a bot fills it in.
  website: z.string().optional(),
});

// Anyone can write to us, with or without an account.
export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`contact:${ip}`, 5, 60_000).success) {
    return NextResponse.json({ error: "Too many tries. Wait a minute, then try again." }, { status: 429 });
  }

  const parsed = contactSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.message ?? "Something is missing. Check your answers.", field: issue?.path[0] },
      { status: 400 },
    );
  }

  const { name, email, company, message, website } = parsed.data;
  if (website) return NextResponse.json({ ok: true });

  try {
    const session = await auth();
    const saved = await prisma.contactMessage.create({
      data: {
        name,
        email,
        company: company || null,
        message,
        source: "contact_form",
        userId: session?.user.id ?? null,
      },
    });

    // The message is safe at this point. The visitor doesn't wait for the
    // notifications, and none of them failing can turn this into an error.
    after(() =>
      Promise.all([
        notifyStudio({
          subject: `New message from ${name}${company ? ` (${company})` : ""}`,
          message,
          rows: [
            ["Name", name],
            ["Email", email],
            ["Company", company],
          ],
          replyTo: email,
        }),
        notifyAdminsPush({
          title: "New message",
          body: `${name}${company ? ` (${company})` : ""}: ${message.slice(0, 80)}`,
          url: `/admin/inquiries/${saved.id}`,
        }),
        sendToFlowmint("form_submitted", { form: "contact", name, email, company: company || null, message }),
      ]),
    );

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[contact] could not save", err);
    return NextResponse.json(
      { error: "We couldn’t send that just now. Try again, or message us on WhatsApp." },
      { status: 500 },
    );
  }
}
