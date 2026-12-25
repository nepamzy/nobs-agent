"use client";

import { useState } from "react";
import type { ProjectStatus } from "@prisma/client";
import { Plus, X } from "lucide-react";
import { saveProgress } from "@/app/admin/portfolio/actions";
import { SavedForm } from "@/components/saved-form";
import { PROJECT_STEPS } from "@/lib/portal-words";

type Step = { title: string; completed: boolean };

const USUAL: Step[] = [
  "First design to look at",
  "All pages built",
  "Forms and payments tested",
  "Your changes done",
  "Online on your own address",
].map((title) => ({ title, completed: false }));

/** What the client reads in their account: the stage, how far it is, and the steps. */
export function ProgressForm({
  project,
  clients,
}: {
  project: { id: string; clientUserId: string | null; status: ProjectStatus; percent: number; steps: Step[] };
  clients: { id: string; label: string }[];
}) {
  const [client, setClient] = useState(project.clientUserId ?? "");
  const [status, setStatus] = useState(project.status);
  const [percent, setPercent] = useState(project.percent);
  const [steps, setSteps] = useState(project.steps);
  const [tell, setTell] = useState(true);
  const delivered = status === "DELIVERED";

  const change = (index: number, part: Partial<Step>) =>
    setSteps((all) => all.map((step, i) => (i === index ? { ...step, ...part } : step)));

  return (
    <SavedForm action={saveProgress} button={client && tell ? "Save and tell the client" : "Save"} busy="Saving" done="Saved.">
      <input type="hidden" name="id" value={project.id} />
      <input type="hidden" name="percent" value={delivered ? 100 : percent} />
      <input type="hidden" name="steps" value={JSON.stringify(steps.filter((step) => step.title.trim()))} />

      <div>
        <label htmlFor="progress-client" className="field-label">
          Whose project is it?
        </label>
        <select
          id="progress-client"
          name="clientUserId"
          value={client}
          onChange={(event) => setClient(event.target.value)}
          className="input"
        >
          <option value="">Nobody’s, it is only for the website</option>
          {clients.map((one) => (
            <option key={one.id} value={one.id}>
              {one.label}
            </option>
          ))}
        </select>
        <p className="mt-1.5 text-muted">Only people with an account are in this list.</p>
      </div>

      <div className={client ? "grid gap-5" : "hidden"}>
        <div>
          <label htmlFor="progress-status" className="field-label">
            Where does it stand?
          </label>
          <select
            id="progress-status"
            name="status"
            value={status}
            onChange={(event) => {
              setStatus(event.target.value as ProjectStatus);
              if (event.target.value === "DELIVERED") setSteps((all) => all.map((step) => ({ ...step, completed: true })));
            }}
            className="input"
          >
            {PROJECT_STEPS.map((step) => (
              <option key={step.status} value={step.status}>
                {step.label}
              </option>
            ))}
          </select>
          {delivered && <p className="mt-1.5 text-muted">They are then asked how it was to work with us.</p>}
        </div>

        {!delivered && (
          <div>
            <label htmlFor="progress-percent" className="field-label">
              How much is done? {percent === 0 ? "Not shown yet" : `About ${percent}%`}
            </label>
            <input
              id="progress-percent"
              type="range"
              min={0}
              max={100}
              step={5}
              value={percent}
              onChange={(event) => setPercent(Number(event.target.value))}
              className="h-11 w-full accent-accent"
            />
          </div>
        )}

        <fieldset>
          <legend className="field-label">Steps along the way (optional)</legend>
          <ul className="grid gap-2">
            {steps.map((step, i) => (
              <li key={i} className="flex items-center gap-2">
                <label className="flex h-11 w-9 shrink-0 items-center">
                  <input
                    type="checkbox"
                    checked={step.completed}
                    onChange={(event) => change(i, { completed: event.target.checked })}
                    aria-label={`${step.title || "This step"} is done`}
                    className="h-6 w-6 accent-accent"
                  />
                </label>
                <input
                  type="text"
                  value={step.title}
                  onChange={(event) => change(i, { title: event.target.value })}
                  maxLength={150}
                  aria-label={`Step ${i + 1}`}
                  placeholder="First design to look at"
                  className="input"
                />
                <button
                  type="button"
                  onClick={() => setSteps((all) => all.filter((_, other) => other !== i))}
                  aria-label={`Remove step ${i + 1}`}
                  className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg hover:bg-field-strong"
                >
                  <X size={20} aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
          <div className="mt-2 flex flex-wrap gap-x-6">
            <button
              type="button"
              onClick={() => setSteps((all) => [...all, { title: "", completed: false }])}
              className="link inline-flex min-h-11 items-center gap-1.5"
            >
              <Plus size={18} aria-hidden="true" />
              Add a step
            </button>
            {steps.length === 0 && (
              <button type="button" onClick={() => setSteps(USUAL)} className="link min-h-11">
                Use the usual five
              </button>
            )}
          </div>
        </fieldset>

        <label className="flex items-start gap-3">
          <input
            type="checkbox"
            name="tell"
            checked={tell}
            onChange={(event) => setTell(event.target.checked)}
            className="mt-0.5 h-6 w-6 shrink-0 accent-accent"
          />
          <span>
            <span className="font-semibold">Tell the client</span>
            <span className="block text-muted">By email and in their account.</span>
          </span>
        </label>
      </div>
    </SavedForm>
  );
}
