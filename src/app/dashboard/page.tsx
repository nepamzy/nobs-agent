import Link from "next/link";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { FolderPlus, MessageSquare, CreditCard, ArrowUpRight, CalendarClock } from "lucide-react";
import { bookingReference } from "@/lib/booking-emails";
import { TestimonialPopup } from "@/components/testimonial-popup";

const statusLabels: Record<string, string> = {
  SUBMITTED: "Submitted",
  IN_REVIEW: "In review",
  IN_PROGRESS: "In progress",
  REVISION: "Revision",
  DELIVERED: "Delivered",
};

const bookingStatusLabels: Record<string, string> = {
  PENDING: "Awaiting confirmation",
  CONFIRMED: "Confirmed",
  COMPLETED: "Completed",
  REJECTED: "Not accepted",
  CANCELLED: "Cancelled",
};

const meetingLabels: Record<string, string> = {
  video: "Video call",
  phone: "Phone call",
  "in-person": "In person (Kaduna)",
};

// The booking form stores the time exactly as it was typed, so it is shown
// back the same way (no timezone shifting), same as in the emails.
function formatWhen(d: Date) {
  return new Intl.DateTimeFormat("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(d);
}

// Every booking made by this person or for them (by account or by email), so
// a booking placed on the public form shows up here straight away.
async function getMyBookings(userId: string, email: string | null | undefined) {
  try {
    return await prisma.booking.findMany({
      where: { OR: [{ userId }, ...(email ? [{ email: { equals: email, mode: "insensitive" as const } }] : [])] },
      orderBy: { createdAt: "desc" },
      take: 50,
    });
  } catch {
    return [];
  }
}

function fetchClientProjects(userId: string) {
  return prisma.project.findMany({
    where: { clientUserId: userId },
    include: {
      progress: { orderBy: { createdAt: "desc" }, take: 1 },
    },
    orderBy: { updatedAt: "desc" },
  });
}

type ClientProject = Awaited<ReturnType<typeof fetchClientProjects>>[number];

async function getClientProjects(userId: string) {
  try {
    const projects = await fetchClientProjects(userId);
    return { projects, connected: true };
  } catch {
    return { projects: [] as ClientProject[], connected: false };
  }
}

async function getPendingTestimonialProject(userId: string) {
  try {
    return await prisma.project.findFirst({
      where: {
        clientUserId: userId,
        status: "DELIVERED",
        testimonial: null, // the auto-popup only fires once per project, ever
      },
      select: { id: true, title: true },
    });
  } catch {
    return null;
  }
}

export default async function DashboardOverviewPage() {
  const session = await auth();
  const { projects, connected } = await getClientProjects(session!.user.id);
  const pendingTestimonial = await getPendingTestimonialProject(session!.user.id);
  const myBookings = await getMyBookings(session!.user.id, session!.user.email);

  return (
    <div>
      {pendingTestimonial && (
        <TestimonialPopup projectId={pendingTestimonial.id} projectTitle={pendingTestimonial.title} />
      )}
      <div className="glass rounded-2xl p-6">
        <p className="font-[family-name:var(--font-display)] text-lg font-medium">
          Hi {session!.user.name?.split(" ")[0] ?? "there"}, here&apos;s what&apos;s happening.
        </p>
        <p className="mt-1 text-sm text-[var(--color-slate)]">
          {projects.length === 0
            ? "No active projects linked to your account yet."
            : `${projects.length} project${projects.length === 1 ? "" : "s"} on file.`}
        </p>
      </div>

      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <Link
          href="/dashboard/new-project"
          className="glass flex items-center gap-2.5 rounded-xl p-4 text-sm font-medium transition hover:border-[var(--color-brass)]/50"
        >
          <FolderPlus size={18} className="text-[var(--color-brass)]" /> New project
        </Link>
        <Link
          href="/dashboard/messages"
          className="glass flex items-center gap-2.5 rounded-xl p-4 text-sm font-medium transition hover:border-[var(--color-brass)]/50"
        >
          <MessageSquare size={18} className="text-[var(--color-brass)]" /> Message us
        </Link>
        <Link
          href="/dashboard/payments"
          className="glass flex items-center gap-2.5 rounded-xl p-4 text-sm font-medium transition hover:border-[var(--color-brass)]/50"
        >
          <CreditCard size={18} className="text-[var(--color-brass)]" /> Make a payment
        </Link>
      </div>

      {myBookings.length > 0 && (
        <div className="mt-6">
          <h2 className="mb-3 font-[family-name:var(--font-mono)] text-xs uppercase tracking-wider text-[var(--color-brass)]">
            Your bookings ({myBookings.length})
          </h2>
          <div className="space-y-3">
            {myBookings.map((b) => (
              <div key={b.id} className="glass rounded-2xl p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <p className="font-[family-name:var(--font-display)] text-base font-medium">{b.serviceInterest}</p>
                    <p className="mt-1 text-xs text-[var(--color-slate)]">
                      {bookingReference(b.id)} · Budget: {b.budgetRange}
                    </p>
                  </div>
                  <span className="rounded-full border border-[var(--color-line)] px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
                    {bookingStatusLabels[b.status] ?? b.status}
                  </span>
                </div>
                <p className="mt-3 flex items-center gap-1.5 text-xs text-[var(--color-slate)]">
                  <CalendarClock size={13} className="text-[var(--color-brass)]" />
                  {meetingLabels[b.meetingType] ?? b.meetingType} · {formatWhen(b.scheduledFor)}
                </p>
                {b.agreedAmount != null && (
                  <Link
                    href="/dashboard/payments"
                    className="mt-3 inline-flex items-center gap-1 text-xs text-[var(--color-brass)] underline underline-offset-4"
                  >
                    See price and payments <ArrowUpRight size={12} />
                  </Link>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {!connected && (
        <div className="glass mt-6 rounded-2xl p-8 text-sm text-[var(--color-slate)]">
          Not connected to a database yet, once your project is set up, its progress
          will appear here.
        </div>
      )}

      {connected && projects.length === 0 && (
        <div className="glass mt-6 rounded-2xl p-8 text-sm text-[var(--color-slate)]">
          No projects are linked to your account yet.{" "}
          <Link href="/dashboard/new-project" className="text-[var(--color-brass)] underline underline-offset-4">
            Submit a brief
          </Link>{" "}
          to get one started.
        </div>
      )}

      <div className="mt-6 space-y-3">
        {projects.map((project) => {
          const latestProgress = project.progress[0]?.percentage ?? 0;
          return (
            <Link
              key={project.id}
              href={`/dashboard/projects/${project.id}`}
              className="glass group flex items-center justify-between gap-4 rounded-2xl p-6 transition hover:border-[var(--color-brass)]/50"
            >
              <div className="flex-1">
                <div className="flex items-center gap-3">
                  <h2 className="font-[family-name:var(--font-display)] text-lg font-medium">
                    {project.title}
                  </h2>
                  <span className="rounded-full border border-[var(--color-line)] px-2.5 py-0.5 text-[11px] uppercase tracking-wider text-[var(--color-slate)]">
                    {statusLabels[project.status] ?? project.status}
                  </span>
                </div>
                <div className="mt-3 h-1.5 w-full max-w-xs overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[var(--color-brass)] transition-all"
                    style={{ width: `${latestProgress}%` }}
                  />
                </div>
                <p className="mt-1.5 text-xs text-[var(--color-slate)]">{latestProgress}% complete</p>
              </div>
              <ArrowUpRight
                size={18}
                className="shrink-0 text-[var(--color-slate)] transition group-hover:translate-x-1 group-hover:-translate-y-1 group-hover:text-[var(--color-brass)]"
              />
            </Link>
          );
        })}
      </div>
    </div>
  );
}
