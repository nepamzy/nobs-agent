import type { Job } from "@prisma/client";

export function JobForm({
  action,
  defaultValues,
}: {
  action: (formData: FormData) => Promise<void>;
  defaultValues?: Job;
}) {
  return (
    <form action={action} className="glass grid gap-5 rounded-2xl p-5 sm:p-6">
      {defaultValues && <input type="hidden" name="id" value={defaultValues.id} />}

      <div>
        <label htmlFor="job-title" className="field-label">
          Name of the job
        </label>
        <input
          id="job-title"
          name="title"
          required
          minLength={2}
          maxLength={150}
          defaultValue={defaultValues?.title}
          className="input"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-3">
        <div>
          <label htmlFor="job-location" className="field-label">
            Where
          </label>
          <input
            id="job-location"
            name="location"
            required
            maxLength={100}
            placeholder="Kaduna"
            defaultValue={defaultValues?.location}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="job-type" className="field-label">
            How much time
          </label>
          <select id="job-type" name="type" defaultValue={defaultValues?.type ?? "Full-time"} className="input">
            <option>Full-time</option>
            <option>Part-time</option>
            <option>Contract</option>
          </select>
        </div>
        <div>
          <label htmlFor="job-department" className="field-label">
            Team (optional)
          </label>
          <input
            id="job-department"
            name="department"
            maxLength={100}
            defaultValue={defaultValues?.department ?? ""}
            className="input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="job-description" className="field-label">
          What the job is
        </label>
        <textarea
          id="job-description"
          name="description"
          required
          minLength={10}
          rows={6}
          defaultValue={defaultValues?.description}
          className="input"
        />
      </div>

      <div>
        <label htmlFor="job-requirements" className="field-label">
          Who you are looking for (optional)
        </label>
        <textarea
          id="job-requirements"
          name="requirements"
          rows={5}
          defaultValue={defaultValues?.requirements ?? ""}
          className="input"
        />
        <p className="mt-1.5 text-muted">Start a line with a dash to make a list.</p>
      </div>

      <label className="flex min-h-11 items-center gap-3 font-semibold">
        <input
          type="checkbox"
          name="active"
          defaultChecked={defaultValues?.active ?? true}
          className="h-5 w-5 accent-accent"
        />
        People can apply for it now
      </label>

      <button type="submit" className="btn btn-action w-fit">
        {defaultValues ? "Save changes" : "Add the job"}
      </button>
    </form>
  );
}
