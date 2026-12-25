import { prisma } from "@/lib/prisma";

export const WORKER_POOL_JOB_ID = "worker-general-pool";

const TITLE = "A future role";

/**
 * Where people go who leave their details on /careers/worker, before there is
 * a role for them. It is a real Job, so their CV goes through the same form,
 * list and conversation as any application. It is closed, which keeps it out
 * of the open roles, and is made the first time somebody sends theirs.
 */
export const workerPoolJob = () =>
  prisma.job.upsert({
    where: { id: WORKER_POOL_JOB_ID },
    create: {
      id: WORKER_POOL_JOB_ID,
      title: TITLE,
      description: "People who left their details before there was a role for them.",
      active: false,
    },
    update: { title: TITLE },
  });
