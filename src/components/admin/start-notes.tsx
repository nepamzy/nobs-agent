import { startNotes } from "@/app/admin/clients/[id]/briefs/actions";
import { SavedForm } from "@/components/saved-form";
import { scopingBookPackages } from "@/lib/data/scoping-book";

const kinds = [...new Set(scopingBookPackages.map((book) => book.category))];

/** Opens the questions for one client: from their page, or from the scoping book with a list to choose from. */
export function StartNotes({
  clientId,
  clients,
  wants,
}: {
  clientId?: string;
  clients?: { id: string; label: string }[];
  /** What they booked, chosen already. */
  wants?: string;
}) {
  return (
    <SavedForm action={startNotes} button="Open the questions" busy="Opening" done="Opened." look="btn-brand">
      {clientId ? (
        <input type="hidden" name="clientId" value={clientId} />
      ) : (
        <div>
          <label htmlFor="notes-client" className="field-label">
            Who are you talking to?
          </label>
          <select id="notes-client" name="clientId" defaultValue="" className="input">
            <option value="" disabled>
              Choose a client
            </option>
            {clients?.map((client) => (
              <option key={client.id} value={client.id}>
                {client.label}
              </option>
            ))}
          </select>
        </div>
      )}
      <div>
        <label htmlFor="notes-package" className="field-label">
          What do they want built?
        </label>
        <select
          id="notes-package"
          name="packageKey"
          defaultValue={scopingBookPackages.some((book) => book.key === wants) ? wants : ""}
          className="input"
        >
          <option value="" disabled>
            Choose a package
          </option>
          {kinds.map((kind) => (
            <optgroup key={kind} label={kind}>
              {scopingBookPackages
                .filter((book) => book.category === kind)
                .map((book) => (
                  <option key={book.key}>{book.key}</option>
                ))}
            </optgroup>
          ))}
        </select>
      </div>
    </SavedForm>
  );
}
