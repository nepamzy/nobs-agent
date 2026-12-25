import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, FileText, Share2 } from "lucide-react";
import { postProjectComment } from "@/app/dashboard/projects/[id]/actions";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { ProgressForm } from "@/components/admin/progress-form";
import { ProjectFileUpload } from "@/components/admin/project-file-upload";
import { ProjectForm } from "@/components/admin/project-form";
import { Conversation } from "@/components/conversation";
import { CopyLink } from "@/components/copy-link";
import { MessageForm } from "@/components/message-form";
import { creditLine } from "@/lib/came-from";
import { toDownloadUrl } from "@/lib/cloudinary-download";
import { siteBase } from "@/lib/email-layout";
import { markProjectReadForAdmin } from "@/lib/messaging";
import { prisma } from "@/lib/prisma";
import { addProjectFile, deleteProject, deleteProjectFile, toggleFeatured, toggleHidden } from "../../actions";

export const metadata: Metadata = { title: "Project" };

export default async function ProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [project, clients] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        client: { select: { name: true } },
        clientUser: { select: { name: true, client: { select: { id: true } } } },
        files: { orderBy: { createdAt: "desc" } },
        milestones: { orderBy: { order: "asc" } },
        progress: { orderBy: { createdAt: "desc" }, take: 1 },
        messages: { orderBy: { createdAt: "asc" }, include: { sender: { select: { name: true, role: true } } } },
      },
    }),
    prisma.user.findMany({
      where: { role: "CLIENT", deletedAt: null },
      orderBy: { name: "asc" },
      select: { id: true, name: true, email: true },
    }),
  ]);
  if (!project) notFound();
  if (project.messages.length > 0) await markProjectReadForAdmin(id);

  const { client, clientUser, files, milestones, progress, messages, ...fields } = project;

  const progressForm = (
    <ProgressForm
      project={{
        id,
        clientUserId: project.clientUserId,
        status: project.status,
        percent: progress[0]?.percentage ?? 0,
        steps: milestones.map(({ title, completed }) => ({ title, completed })),
      }}
      clients={clients.map((one) => ({ id: one.id, label: `${one.name}, ${one.email}` }))}
    />
  );

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <Link href="/admin/portfolio" className="link inline-flex min-h-11 items-center gap-2">
          <ArrowLeft size={18} aria-hidden="true" />
          All projects
        </Link>
        <h1 className="display-md">{project.title}</h1>
        <p className="text-muted">
          {clientUser && (
            <>
              For{" "}
              {clientUser.client ? (
                <Link href={`/admin/clients/${clientUser.client.id}`} className="link">
                  {clientUser.name}
                </Link>
              ) : (
                clientUser.name
              )}
              .{" "}
            </>
          )}
          {project.hidden ? "Not on the website." : project.featured ? "On the website, shown first." : "On the website."}
        </p>
        <div className="mt-4 flex flex-wrap gap-3">
          {!project.hidden && (
            <>
              <Link href={`/portfolio/${project.slug}`} className="btn btn-brand btn-sm">
                See it on the website
              </Link>
              <Link href={`/admin/share/work-${project.slug}`} className="btn btn-line btn-sm">
                <Share2 size={18} aria-hidden="true" />
                Post about it
              </Link>
              <form action={toggleFeatured}>
                <input type="hidden" name="id" value={id} />
                <input type="hidden" name="featured" value={String(project.featured)} />
                <button type="submit" className="btn btn-line btn-sm">
                  {project.featured ? "Don’t show it first" : "Show it first"}
                </button>
              </form>
            </>
          )}
          <form action={toggleHidden}>
            <input type="hidden" name="id" value={id} />
            <input type="hidden" name="hidden" value={String(project.hidden)} />
            <button type="submit" className="btn btn-line btn-sm">
              {project.hidden ? "Put it on the website" : "Take it off the website"}
            </button>
          </form>
        </div>
      </div>

      {clientUser ? (
        <>
          <section className="glass rounded-2xl p-5 sm:p-6">
            <h2 className="text-xl font-bold">What the client sees</h2>
            <p className="mb-5 text-muted">
              In their account, under Projects.{" "}
              <Link href={`/dashboard/projects/${id}`} className="link">
                Open their page
              </Link>
            </p>
            {progressForm}
          </section>

          <section className="glass rounded-2xl p-5 sm:p-6">
            <h2 className="text-xl font-bold">Files</h2>
            <p className="mb-4 text-muted">What you add shows on their page, ready to download. Theirs show here.</p>
            {files.length > 0 && (
              <ul className="mb-4 divide-y divide-line border-y border-line">
                {files.map((file) => (
                  <li key={file.id} className="flex flex-wrap items-center justify-between gap-x-5">
                    <a
                      href={toDownloadUrl(file.url, file.fileName)}
                      className="link inline-flex min-h-11 min-w-0 items-center gap-2"
                    >
                      <FileText size={18} aria-hidden="true" className="shrink-0" />
                      <span className="break-all">{file.fileName}</span>
                    </a>
                    <span className="flex items-center gap-5 text-muted">
                      {file.uploadedByRole === "CLIENT" ? "from the client" : "from us"}
                      <form action={deleteProjectFile}>
                        <input type="hidden" name="id" value={file.id} />
                        <ConfirmSubmit message={`Remove "${file.fileName}"? The client loses it too.`} className="link min-h-11 text-bad">
                          Remove
                        </ConfirmSubmit>
                      </form>
                    </span>
                  </li>
                ))}
              </ul>
            )}
            <ProjectFileUpload projectId={id} addFileAction={addProjectFile} />
          </section>
        </>
      ) : (
        <details className="glass rounded-2xl p-5 sm:p-6">
          <summary className="cursor-pointer text-xl font-bold">Let a client follow it in their account</summary>
          <div className="mt-5">{progressForm}</div>
        </details>
      )}

      {(clientUser || messages.length > 0) && (
        <section id="messages" className="glass scroll-mt-28 rounded-2xl p-5 sm:p-6">
          <h2 className="mb-4 text-xl font-bold">Messages about this project</h2>
          <Conversation
            empty="Nothing written yet. The client can write to you from their page of this project."
            lines={messages.map((message) => ({
              id: message.id,
              mine: message.sender.role !== "CLIENT",
              who: message.sender.name,
              body: message.body,
              at: message.createdAt,
            }))}
          />
          <MessageForm action={postProjectComment} fields={{ projectId: id }} attach={false} label="Your answer" />
        </section>
      )}

      <div className="mt-4">
        <h2 className="mb-4 text-2xl font-bold">
          {project.hidden ? "For the website, once it is ready to show" : "What the website shows"}
        </h2>
        <ProjectForm project={{ ...fields, clientName: client?.name }} />
      </div>

      {!project.hidden && !project.nda && (
        <section className="glass rounded-2xl p-5 sm:p-6">
          <h2 className="text-xl font-bold">Your name on their website</h2>
          <p className="mb-4 max-w-[62ch] text-muted">
            If the client agrees, put this line at the bottom of the website you built for them. Whoever clicks it lands
            on the page about this project, and Visitors shows how many came that way.
          </p>
          <CopyLink link={creditLine(siteBase(), project.slug)} label="Line for their website" button="Copy the line" />
        </section>
      )}

      <details className="px-1">
        <summary className="link w-fit cursor-pointer py-2">Delete this project</summary>
        <form action={deleteProject} className="mt-3">
          <input type="hidden" name="id" value={id} />
          <p className="mb-3 max-w-[60ch] text-muted">
            It disappears from the website{clientUser ? " and from the client’s account, with its files" : ""}. To only
            hide it, take it off the website instead.
          </p>
          <ConfirmSubmit message={`Delete "${project.title}"? This cannot be undone.`} className="btn btn-line btn-sm text-bad">
            Delete the project
          </ConfirmSubmit>
        </form>
      </details>
    </div>
  );
}
