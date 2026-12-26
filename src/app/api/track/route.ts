import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { createHash } from "crypto";
import { auth } from "@/auth";
import { todayInNigeria } from "@/lib/nigeria-time";
import { prisma } from "@/lib/prisma";
import { rateLimit } from "@/lib/rate-limit";
import { TEAM_COOKIE, teamCookie } from "@/lib/team-device";

const trackSchema = z.object({
  path: z.string().trim().min(1).max(300),
  visitorId: z.string().trim().max(100).optional(),
  // Only on the first page of a visit: the site or link it started from.
  from: z.string().regex(/^[a-z0-9._-]{1,60}$/).optional().catch(undefined),
});

// These addresses end in a private key. We count the page, never the key.
const PRIVATE = /^(\/(?:receipt|invoice|pay|review|reset-password|careers\/status|partner\/waitlist))\/.+/;

// Common bot/crawler signatures, kept intentionally short, this is a
// courtesy filter to keep the numbers roughly honest, not a security
// measure. A determined bot can still get counted, that's fine, the goal
// is "roughly real visitor counts," not airtight bot detection.
const BOT_PATTERNS = /bot|crawl|spider|slurp|bingpreview|facebookexternalhit|whatsapp|telegrambot/i;

// The IP itself is never stored, only a one-way hash. Preferred input is
// the client-generated visitor ID (stable per browser per day, immune to
// the IP rotation that caused one real visitor to get counted several
// times). IP+UA is kept only as a fallback for the rare case a visitor's
// browser blocks localStorage entirely.
function computeVisitorHash(input: string): string {
  const today = todayInNigeria();
  return createHash("sha256").update(`${input}|${today}`).digest("hex");
}

export async function POST(req: NextRequest) {
  const userAgent = req.headers.get("user-agent") ?? "";
  if (BOT_PATTERNS.test(userAgent)) {
    return NextResponse.json({ ok: true, tracked: false });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ?? "unknown";
  // Generous limit, this just stops one browser tab from spamming the
  // endpoint, not meant to block real traffic.
  const { success: withinLimit } = rateLimit(`track:${ip}`, 30, 60_000);
  if (!withinLimit) {
    return NextResponse.json({ ok: true, tracked: false });
  }

  // Our own visits are left out, so the numbers are real visitors only.
  if (req.cookies.has(TEAM_COOKIE)) {
    return NextResponse.json({ ok: true, tracked: false });
  }
  const role = (await auth())?.user?.role;
  if (role === "ADMIN" || role === "STAFF") {
    const skipped = NextResponse.json({ ok: true, tracked: false });
    skipped.cookies.set(teamCookie);
    return skipped;
  }

  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const parsed = trackSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false }, { status: 400 });
  }

  const device = /mobile|android|iphone/i.test(userAgent) ? "mobile" : "desktop";
  const dedupInput = parsed.data.visitorId || `${ip}|${userAgent}`;
  const visitorHash = computeVisitorHash(dedupInput);

  try {
    const created = await prisma.pageView.create({
      data: {
        path: parsed.data.path.replace(PRIVATE, "$1"),
        device,
        referrer: parsed.data.from ?? null,
        visitorHash,
      },
      select: { id: true },
    });
    return NextResponse.json({ ok: true, tracked: true, id: created.id });
  } catch (err) {
    console.error("[track] failed", err);
    return NextResponse.json({ ok: true, tracked: false });
  }
}
