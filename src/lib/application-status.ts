import type { ApplicationStatus } from "@prisma/client";

/** Where a job application stands, in words. */
export const applicationStatus: Record<ApplicationStatus, string> = {
  RECEIVED: "Received",
  IN_REVIEW: "In review",
  INTERVIEWING: "Interview",
  HIRED: "Hired",
  REJECTED: "Not this time",
};
