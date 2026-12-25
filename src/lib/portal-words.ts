import type { BookingStatus, ProjectStatus } from "@prisma/client";

/** The road of a project, in order, as the client reads it. */
export const PROJECT_STEPS: { status: ProjectStatus; label: string }[] = [
  { status: "SUBMITTED", label: "Received" },
  { status: "IN_REVIEW", label: "In review" },
  { status: "IN_PROGRESS", label: "Being built" },
  { status: "REVISION", label: "Your changes" },
  { status: "DELIVERED", label: "Delivered" },
];

export const projectStep = (status: ProjectStatus) => PROJECT_STEPS.findIndex((step) => step.status === status);

export const bookingStatus: Record<BookingStatus, string> = {
  PENDING: "Waiting for us to confirm",
  CONFIRMED: "Confirmed",
  COMPLETED: "Done",
  REJECTED: "Not accepted",
  CANCELLED: "Cancelled",
};

export const meetingName: Record<string, string> = {
  video: "Video call",
  phone: "Phone call",
  "in-person": "In person, in Kaduna",
};
