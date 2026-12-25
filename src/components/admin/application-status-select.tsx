"use client";

import type { ApplicationStatus } from "@prisma/client";
import { updateApplicationStatus } from "@/app/admin/careers/applications/[id]/actions";
import { applicationStatus } from "@/lib/application-status";

/** Saves as soon as another one is chosen. The applicant sees it on their page. */
export function ApplicationStatusSelect({
  applicationId,
  currentStatus,
}: {
  applicationId: string;
  currentStatus: ApplicationStatus;
}) {
  return (
    <form action={updateApplicationStatus}>
      <input type="hidden" name="applicationId" value={applicationId} />
      <label className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="font-semibold">Where it stands</span>
        <select
          key={currentStatus}
          name="status"
          defaultValue={currentStatus}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className="input min-h-11! w-auto! py-1.5!"
        >
          {Object.entries(applicationStatus).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
        <span className="text-muted">They see this on their own page.</span>
      </label>
    </form>
  );
}
