import type { ReactNode } from "react";
import type { Project } from "@prisma/client";
import { createProject, updateProject } from "@/app/admin/portfolio/actions";
import { GalleryUpload } from "@/components/admin/gallery-upload";
import { ImageUpload } from "@/components/admin/image-upload";
import { SavedForm } from "@/components/saved-form";
import { SHOWN_ORDER } from "@/lib/data/projects";
import { prisma } from "@/lib/prisma";

type Values = Partial<Project> & { clientName?: string };

const card = "glass grid gap-5 rounded-2xl p-5 sm:p-6";

function Field({
  name,
  label,
  hint,
  value,
  long = false,
  placeholder,
}: {
  name: string;
  label: string;
  hint?: ReactNode;
  value?: string | number | null;
  /** Room for more than one line. */
  long?: boolean;
  placeholder?: string;
}) {
  const field = {
    id: `project-${name}`,
    name,
    placeholder,
    defaultValue: value ?? undefined,
    className: "input",
    "aria-describedby": hint ? `project-${name}-hint` : undefined,
  };
  return (
    <div>
      <label htmlFor={field.id} className="field-label">
        {label}
      </label>
      {long ? <textarea {...field} className="input min-h-28 [field-sizing:content]" /> : <input type="text" {...field} />}
      {hint && (
        <p id={field["aria-describedby"]} className="mt-1.5 text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

function Tick({ name, on, children }: { name: string; on?: boolean; children: ReactNode }) {
  return (
    <label className="flex items-start gap-3">
      <input type="checkbox" name={name} defaultChecked={on} className="mt-0.5 h-6 w-6 shrink-0 accent-accent" />
      <span>{children}</span>
    </label>
  );
}

/** Everything the website shows about a project. Only what is filled in is shown. */
export async function ProjectForm({ project }: { project?: Values }) {
  const others = await prisma.project.findMany({
    where: { hidden: false, ...(project?.id ? { id: { not: project.id } } : {}) },
    orderBy: SHOWN_ORDER,
    select: { id: true, title: true },
  });
  return (
    <SavedForm
      action={project ? updateProject : createProject}
      button={project ? "Save changes" : "Add the project"}
      busy="Saving"
      done="Saved."
    >
      {project && <input type="hidden" name="id" value={project.id} />}

      <section className={card}>
        <Field
          name="title"
          label="Name of the project"
          placeholder="Lumine: Distribution Management System"
          hint="What it is can follow after a colon."
          value={project?.title}
        />
        <Field
          name="summary"
          label="In one or two sentences"
          long
          hint="Shown under the name, and when somebody shares the link."
          value={project?.summary}
        />
        <div className="grid gap-5 sm:grid-cols-2">
          <Field name="industry" label="Kind of business" placeholder="Education" value={project?.industry} />
          <Field
            name="clientName"
            label="Name of the client (optional)"
            hint="Shown on the project’s page. Leave it empty to keep it private."
            value={project?.clientName}
          />
        </div>
        <Field name="liveUrl" label="Address of the website (optional)" placeholder="example.com" value={project?.liveUrl} />
        <Tick name="nda" on={project?.nda}>
          <span className="font-semibold">Keep the address and the client private</span>
          <span className="block text-muted">
            For work under an NDA. You still see both here, visitors never do. The rest of the project shows as usual.
          </span>
        </Tick>
        <Tick name="ownedByNobs" on={project?.ownedByNobs}>
          <span className="font-semibold">Owned by NOBS AGENT</span>
          <span className="block text-muted">
            For our own products, not work done for a client. The card shows an “Owned by NOBS AGENT” tag in its top
            right corner.
          </span>
        </Tick>
      </section>

      <section className={card}>
        <div>
          <ImageUpload name="coverImage" label="Main picture" defaultValue={project?.coverImage} folder="nobs-agent/portfolio" />
          <p className="mt-2 text-muted">A screenshot of the website works best. The whole picture is always shown.</p>
        </div>
        <GalleryUpload defaultValues={project?.gallery} />
      </section>

      <section className={card}>
        <div>
          <h3 className="text-xl font-bold">The story</h3>
          <p className="text-muted">Only what is true, and what the client is happy for people to read.</p>
        </div>
        <Field name="problem" label="What was the problem?" long value={project?.problem} />
        <Field name="solution" label="What did we build?" long value={project?.solution} />
        <Field name="results" label="What is better now?" long value={project?.results} />
      </section>

      <details className="glass rounded-2xl p-5 sm:p-6">
        <summary className="cursor-pointer text-xl font-bold">For readers who know software (optional)</summary>
        <div className="mt-5 grid gap-5">
          <Field
            name="technologies"
            label="Built with"
            placeholder="Next.js, PostgreSQL, Paystack"
            hint="Put a comma between them."
            value={project?.technologies?.join(", ")}
          />
          <Field name="durationWeeks" label="How many weeks did it take?" value={project?.durationWeeks} />
          <Field name="constraints" label="What did we have to work around?" long value={project?.constraints} />
          <Field name="architecture" label="How is it put together?" long value={project?.architecture} />
          <Field
            name="keyEngineeringDecisions"
            label="Which decisions mattered?"
            long
            value={project?.keyEngineeringDecisions}
          />
          <Field name="security" label="How is it kept safe?" long value={project?.security} />
          <Field name="performance" label="How is it kept fast?" long value={project?.performance} />
          <Field
            name="githubUrl"
            label="Code on GitHub"
            placeholder="github.com/name/project"
            hint="Only you see this."
            value={project?.githubUrl}
          />
        </div>
      </details>

      <section className={card}>
        <div>
          <h3 className="text-xl font-bold">Where it shows</h3>
          <p className="text-muted">The home page and the portfolio both follow this order.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="project-place" className="field-label">
              Where should it go?
            </label>
            <select id="project-place" name="place" defaultValue={project ? "" : "top"} className="input">
              {project && <option value="">Leave it where it is</option>}
              <option value="top">At the top</option>
              <option value="before">Directly before</option>
              <option value="after">Directly after</option>
            </select>
          </div>
          <div>
            <label htmlFor="project-nextTo" className="field-label">
              Which project?
            </label>
            <select id="project-nextTo" name="nextTo" defaultValue="" className="input">
              <option value="">For before or after, choose one</option>
              {others.map((other) => (
                <option key={other.id} value={other.id}>
                  {other.title}
                </option>
              ))}
            </select>
          </div>
        </div>
      </section>

      {!project && (
        <section className={card}>
          <Tick name="show" on>
            <span className="font-semibold">Put it on the website now</span>
            <span className="block text-muted">Without the tick only you see it, until you are done.</span>
          </Tick>
        </section>
      )}
    </SavedForm>
  );
}
