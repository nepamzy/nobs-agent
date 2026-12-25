import { startProject } from "@/app/admin/portfolio/actions";
import { SavedForm } from "@/components/saved-form";

/** Opens a project in a client's account, from their page or from a booking. */
export function StartProject({ clientUserId, name = "" }: { clientUserId: string; name?: string }) {
  return (
    <details className="mt-4">
      <summary className="btn btn-line btn-sm w-fit cursor-pointer list-none">Start a project for them</summary>
      <div className="mt-4 border-t border-line pt-4">
        <SavedForm action={startProject} button="Start the project" busy="Starting" done="Started." look="btn-brand">
          <input type="hidden" name="clientUserId" value={clientUserId} />
          <div>
            <label htmlFor="start-title" className="field-label">
              Name of the project
            </label>
            <input id="start-title" name="title" required minLength={2} maxLength={200} defaultValue={name} className="input" />
            <p className="mt-1.5 text-muted">
              They follow it in their account: where it stands, the files and the messages. It is not on the website.
            </p>
          </div>
        </SavedForm>
      </div>
    </details>
  );
}
