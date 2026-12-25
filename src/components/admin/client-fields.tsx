/** The fields of a client, for adding one and for changing one. */
export function ClientFields({
  client,
}: {
  client?: { id: string; name: string; organization: string | null; sector: string | null };
}) {
  return (
    <>
      {client && <input type="hidden" name="id" value={client.id} />}
      <div>
        <label htmlFor="client-name" className="field-label">
          Name
        </label>
        <input
          id="client-name"
          name="name"
          defaultValue={client?.name}
          required
          minLength={2}
          maxLength={150}
          className="input"
        />
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="client-business" className="field-label">
            Business (optional)
          </label>
          <input
            id="client-business"
            name="organization"
            defaultValue={client?.organization ?? ""}
            maxLength={150}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="client-sector" className="field-label">
            What it does (optional)
          </label>
          <input
            id="client-sector"
            name="sector"
            defaultValue={client?.sector ?? ""}
            maxLength={100}
            placeholder="Education"
            className="input"
          />
        </div>
      </div>
    </>
  );
}
