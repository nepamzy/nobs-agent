import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/auth";
import { isConfirmLinkGood } from "@/lib/email-confirm";
import { prisma } from "@/lib/prisma";

// The button in the welcome email, and in the email sent from the overview.
export async function GET(req: NextRequest) {
  const { pathname, search, searchParams } = req.nextUrl;
  const go = (address: string) => NextResponse.redirect(new URL(address, req.nextUrl.origin));

  const session = await auth();
  if (!session) return go(`/login?callbackUrl=${encodeURIComponent(pathname + search)}`);

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, email: true, emailConfirmedAt: true },
  });
  if (!user) return go("/login");
  if (user.emailConfirmedAt) return go("/dashboard");
  if (!isConfirmLinkGood(user, searchParams.get("until") ?? "", searchParams.get("key") ?? "")) {
    return go("/dashboard?email=expired");
  }

  await prisma.user.update({ where: { id: user.id }, data: { emailConfirmedAt: new Date() } });
  return go("/dashboard?email=confirmed");
}
