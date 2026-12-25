import { NextRequest, NextResponse, after } from "next/server";
import { z } from "zod";
import { sourceName } from "@/lib/came-from";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { sendToFlowmint } from "@/lib/flowmint";
import { notifyAdminsPush } from "@/lib/push";
import { notifyStudio } from "@/lib/studio-email";
import { normalizeWhatsappNumber, whatsappLinkTo } from "@/lib/whatsapp-link";

// People who leave a WhatsApp number: the planner and the short form at the
// end of the homepage. No account needed, so this only checks that the
// answers make sense and slows down anyone sending a lot of them.

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((value) => value || null);

const leadSchema = z.object({
  name: z.string().trim().min(2, "Write your name.").max(100, "That name is too long."),
  phone: z.string().trim().max(40),
  business: optionalText(120),
  needs: z.array(z.string().trim().min(1).max(120)).max(12).optional().default([]),
  timing: optionalText(80),
  message: optionalText(3000),
  service: optionalText(120),
  page: optionalText(200),
  via: optionalText(80),
  // Hidden on the page, so only a bot fills it in.
  website: z.string().optional(),
});

export async function POST(req: NextRequest) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  if (!rateLimit(`lead:${ip}`, 5, 60_000).success) {
    return NextResponse.json({ error: "Too many tries. Wait a minute, then try again." }, { status: 429 });
  }

  const parsed = leadSchema.safeParse(await req.json().catch(() => null));
  if (!parsed.success) {
    const issue = parsed.error.issues[0];
    return NextResponse.json(
      { error: issue?.path[0] === "name" ? issue.message : "Something is missing. Check your answers.", field: issue?.path[0] },
      { status: 400 },
    );
  }

  const { website, phone: rawPhone, ...answers } = parsed.data;
  if (website) return NextResponse.json({ ok: true });

  const phone = normalizeWhatsappNumber(rawPhone);
  if (!phone) {
    return NextResponse.json(
      { error: "That number doesn’t look complete. Check it and send again.", field: "phone" },
      { status: 400 },
    );
  }

  try {
    // A partner who sent them counts more than the app the link was opened in.
    const code = req.cookies.get("nobs_ref")?.value;
    const partner = code
      ? await prisma.referralPartner.findUnique({
          where: { referralCode: code },
          select: { user: { select: { name: true } } },
        })
      : null;
    const via = partner ? `${partner.user.name} (partner)` : answers.via && sourceName(answers.via);
    const lead = await prisma.lead.create({ data: { ...answers, phone, via } });

    // The visitor never waits for these, and none of them can undo the save.
    after(async () => {
      await Promise.all([
        notifyStudio({
          subject: `${lead.name} wants you to message them on WhatsApp`,
          message: lead.message,
          rows: [
            ["Name", lead.name],
            ["WhatsApp", `+${lead.phone}`],
            ["Runs", lead.business],
            ["Needs", lead.needs.join(", ")],
            ["When", lead.timing],
            ["Suggested package", lead.service],
            ["Sent from", lead.page],
            ["Came through", lead.via],
          ],
          link: {
            href: whatsappLinkTo(lead.phone, `Hello ${lead.name}, this is NOBS AGENT. You asked us to message you.`)!,
            label: `Message ${lead.name} on WhatsApp`,
          },
        }),
        notifyAdminsPush({
          title: "New lead",
          body: `${lead.name}${lead.business ? `, ${lead.business}` : ""}. Message them on WhatsApp.`,
          url: "/admin/leads",
        }),
        sendToFlowmint("form_submitted", { form: "lead", ...answers, phone: `+${lead.phone}`, via }),
      ]);
    });

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[leads] could not save", err);
    return NextResponse.json(
      { error: "We couldn’t save that just now. Try again, or message us on WhatsApp." },
      { status: 500 },
    );
  }
}
