"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { Plus, X } from "lucide-react";
import { createBookingManually } from "@/app/admin/bookings/actions";
import { services, budgetOptionsForService, OTHER_SERVICE_OPTION } from "@/lib/booking-budget-options";

const inputClass = "input";

export type BookingClientOption = { id: string; name: string; organization: string | null; email: string | null };

type BudgetMode = "preset" | "amount" | "range";

// For a client who called, wrote on WhatsApp or was booked in person. It makes
// the same booking as the public form.
export function AddBookingForm({ clients = [] }: { clients?: BookingClientOption[] }) {
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [error, setError] = useState<string | null>(null);
  const [serviceInterest, setServiceInterest] = useState("");
  const [budgetRange, setBudgetRange] = useState("");
  const [budgetMode, setBudgetMode] = useState<BudgetMode>("preset");
  const [clientId, setClientId] = useState("");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");

  const budgetOptions = serviceInterest ? budgetOptionsForService(serviceInterest) : [];

  function handleServiceChange(e: ChangeEvent<HTMLSelectElement>) {
    const next = e.target.value;
    setServiceInterest(next);
    const options = budgetOptionsForService(next);
    setBudgetRange(options.length === 1 ? options[0] : "");
  }

  // Picking a client fills in their name and email; the booking is then
  // attached to their account and shows in their own dashboard.
  function handleClientChange(e: ChangeEvent<HTMLSelectElement>) {
    const id = e.target.value;
    setClientId(id);
    const picked = clients.find((c) => c.id === id);
    if (picked) {
      setFullName(picked.name);
      setEmail(picked.email ?? "");
    }
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setStatus("submitting");
    setError(null);

    const form = e.currentTarget;
    const result = await createBookingManually(new FormData(form));
    if (!result.ok) {
      setStatus("error");
      setError(result.error);
      return;
    }

    setStatus("success");
    form.reset();
    setServiceInterest("");
    setBudgetRange("");
    setBudgetMode("preset");
    setClientId("");
    setFullName("");
    setEmail("");
    setTimeout(() => {
      setStatus("idle");
      setOpen(false);
    }, 1500);
  }

  if (!open) {
    return (
      <button
        type="button"
        onClick={() => setOpen(true)}
        className="btn btn-line btn-sm mt-4"
      >
        <Plus size={18} aria-hidden="true" /> Add a booking yourself
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass relative mt-4 grid gap-5 rounded-2xl p-5 sm:p-6">
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close"
        className="absolute end-3 top-3 flex h-11 w-11 items-center justify-center rounded-lg hover:bg-field-strong"
      >
        <X size={20} aria-hidden="true" />
      </button>
      <h2 className="pe-10 text-xl font-bold">Add a booking you took by phone, WhatsApp or in person</h2>

      {clients.length > 0 && (
        <div>
          <label htmlFor="add-clientId" className="field-label">
            Someone from your clients (optional)
          </label>
          <select id="add-clientId" name="clientId" value={clientId} onChange={handleClientChange} className={inputClass}>
            <option value="">Someone new</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
                {c.organization ? ` (${c.organization})` : ""}
                {c.email ? `, ${c.email}` : ""}
              </option>
            ))}
          </select>
          <p className="mt-1 text-muted">
            They get an email with all the details, and the booking shows on their page.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label htmlFor="add-fullName" className="field-label">Client name</label>
          <input id="add-fullName"
            name="fullName"
            required
            minLength={2}
            maxLength={100}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="add-email" className="field-label">Email</label>
          <input id="add-email"
            name="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="add-serviceInterest" className="field-label">What do they want built?</label>
        <select id="add-serviceInterest" name="serviceInterest" required value={serviceInterest} onChange={handleServiceChange} className={inputClass}>
          <option value="" disabled>Select one</option>
          {services.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
          <option value={OTHER_SERVICE_OPTION}>{OTHER_SERVICE_OPTION}</option>
        </select>
        {serviceInterest === OTHER_SERVICE_OPTION && (
          <input
            name="serviceOther"
            required
            minLength={2}
            maxLength={150}
            autoFocus
            placeholder="Write what they want built"
            aria-label="What do they want built?"
            className={`${inputClass} mt-2`}
          />
        )}
      </div>

      <div>
        <p className="field-label">Budget</p>
        <div className="mb-2 flex flex-wrap gap-2">
          {(
            [
              ["preset", "Pick a range"],
              ["amount", "Type an amount"],
              ["range", "Type a range"],
            ] as [BudgetMode, string][]
          ).map(([mode, label]) => (
            <label
              key={mode}
              className="chip relative cursor-pointer"
            >
              <input
                type="radio"
                name="budgetMode"
                value={mode}
                checked={budgetMode === mode}
                onChange={() => setBudgetMode(mode)}
                className="sr-only"
              />
              {label}
            </label>
          ))}
        </div>

        {budgetMode === "preset" && (
          <select
            name="budgetRange"
            required
            disabled={!serviceInterest}
            value={budgetRange}
            onChange={(e) => setBudgetRange(e.target.value)}
            className={`${inputClass} disabled:cursor-not-allowed disabled:opacity-50`}
          >
            <option value="" disabled>{serviceInterest ? "Select one" : "Pick a package first"}</option>
            {budgetOptions.map((b) => (
              <option key={b} value={b}>{b}</option>
            ))}
          </select>
        )}

        {budgetMode === "amount" && (
          <div className="flex items-center gap-2">
            <span className="text-muted">₦</span>
            <input
              name="budgetAmount"
              required
              inputMode="numeric"
              placeholder="e.g. 1500000"
              aria-label="Budget amount in Naira"
              className={inputClass}
            />
          </div>
        )}

        {budgetMode === "range" && (
          <div className="flex items-center gap-2">
            <span className="text-muted">₦</span>
            <input
              name="budgetMin"
              required
              inputMode="numeric"
              placeholder="From, e.g. 1000000"
              aria-label="Budget range from, in Naira"
              className={inputClass}
            />
            <span className="text-muted">to</span>
            <input
              name="budgetMax"
              required
              inputMode="numeric"
              placeholder="To, e.g. 2000000"
              aria-label="Budget range to, in Naira"
              className={inputClass}
            />
          </div>
        )}
        <p className="mt-1 text-muted">
          The client sees this in the email. You set the real price later, on the booking.
        </p>
      </div>

      <div>
        <label htmlFor="add-meetingType" className="field-label">Meeting type</label>
        <select id="add-meetingType" name="meetingType" required defaultValue="" className={inputClass}>
          <option value="" disabled>Select one</option>
          <option value="video">Video call</option>
          <option value="phone">Phone call</option>
          <option value="in-person">In person (Kaduna)</option>
        </select>
      </div>

      <div>
        <label htmlFor="add-scheduledFor" className="field-label">Date and time</label>
        <input id="add-scheduledFor" name="scheduledFor" type="datetime-local" required className={inputClass} />
      </div>

      <div>
        <label htmlFor="add-notes" className="field-label">Notes (optional)</label>
        <textarea id="add-notes" name="notes" maxLength={3000} rows={3} className={inputClass} />
      </div>

      {error && <p role="alert" className="text-bad">{error}</p>}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="btn btn-action btn-sm w-fit"
      >
        {status === "submitting" ? "Adding" : status === "success" ? "Added" : "Add the booking"}
      </button>
    </form>
  );
}
