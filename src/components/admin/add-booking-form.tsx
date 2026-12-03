"use client";

import { useState, type FormEvent, type ChangeEvent } from "react";
import { Plus, X, Loader2, CheckCircle2 } from "lucide-react";
import { createBookingManually } from "@/app/admin/bookings/actions";
import { services, budgetOptionsForService, OTHER_SERVICE_OPTION } from "@/lib/booking-budget-options";

const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/5 px-3 py-2 text-sm outline-none focus:border-[var(--color-brass)]";

export type BookingClientOption = { id: string; name: string; organization: string | null; email: string | null };

type BudgetMode = "preset" | "amount" | "range";

// For a client who called, WhatsApp'd, or was booked in person — same
// Booking row the rest of the app already works from, entered by staff
// instead of submitted through the public form.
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
        className="mt-4 inline-flex items-center gap-2 rounded-full border border-[var(--color-line)] px-4 py-2 text-sm font-medium transition hover:border-[var(--color-brass)]"
      >
        <Plus size={14} /> Add booking manually
      </button>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="glass relative mt-4 space-y-4 rounded-xl p-5">
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Close"
        className="absolute right-4 top-4 text-[var(--color-slate)] hover:text-[var(--color-paper)]"
      >
        <X size={16} />
      </button>
      <p className="text-sm font-medium">Add a booking taken by phone, WhatsApp, or in person</p>

      {clients.length > 0 && (
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">
            Client (optional): pick someone who already has an account
          </label>
          <select name="clientId" value={clientId} onChange={handleClientChange} className={inputClass}>
            <option value="">Not on the site yet, type their details</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id} className="bg-[var(--color-ink)]">
                {c.name}
                {c.organization ? ` (${c.organization})` : ""}
                {c.email ? ` · ${c.email}` : ""}
              </option>
            ))}
          </select>
          <p className="mt-1.5 text-xs text-[var(--color-slate)]">
            The booking is added to their dashboard and they get an email with all the details.
          </p>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">Client name</label>
          <input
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
          <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">Email</label>
          <input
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
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">What are they looking to build?</label>
        <select name="serviceInterest" required value={serviceInterest} onChange={handleServiceChange} className={inputClass}>
          <option value="" disabled>Select one</option>
          {services.map((s) => (
            <option key={s} value={s} className="bg-[var(--color-ink)]">{s}</option>
          ))}
          <option value={OTHER_SERVICE_OPTION} className="bg-[var(--color-ink)]">{OTHER_SERVICE_OPTION}</option>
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
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">Budget</label>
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
              className={`cursor-pointer rounded-full border px-3 py-1.5 text-xs transition ${
                budgetMode === mode
                  ? "border-[var(--color-brass)] bg-[var(--color-brass)]/10 text-[var(--color-brass)]"
                  : "border-[var(--color-line)] text-[var(--color-slate)] hover:border-[var(--color-brass)]"
              }`}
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
              <option key={b} value={b} className="bg-[var(--color-ink)]">{b}</option>
            ))}
          </select>
        )}

        {budgetMode === "amount" && (
          <div className="flex items-center gap-2">
            <span className="text-sm text-[var(--color-slate)]">₦</span>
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
            <span className="text-sm text-[var(--color-slate)]">₦</span>
            <input
              name="budgetMin"
              required
              inputMode="numeric"
              placeholder="From, e.g. 1000000"
              aria-label="Budget range from, in Naira"
              className={inputClass}
            />
            <span className="text-sm text-[var(--color-slate)]">to</span>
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
        <p className="mt-1.5 text-xs text-[var(--color-slate)]">
          This is the budget shown on the booking and in the client&apos;s email. The real price is still agreed and set when you confirm it.
        </p>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">Meeting type</label>
        <select name="meetingType" required defaultValue="" className={inputClass}>
          <option value="" disabled>Select one</option>
          <option value="video" className="bg-[var(--color-ink)]">Video call</option>
          <option value="phone" className="bg-[var(--color-ink)]">Phone call</option>
          <option value="in-person" className="bg-[var(--color-ink)]">In person (Kaduna)</option>
        </select>
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">Date &amp; time</label>
        <input name="scheduledFor" type="datetime-local" required className={inputClass} />
      </div>

      <div>
        <label className="mb-1.5 block text-xs font-medium text-[var(--color-slate)]">Notes (optional)</label>
        <textarea name="notes" maxLength={3000} rows={3} className={inputClass} />
      </div>

      {error && <p className="text-sm text-red-400">{error}</p>}

      <button
        type="submit"
        disabled={status === "submitting"}
        className="inline-flex items-center gap-2 rounded-full bg-[var(--color-brass)] px-5 py-2.5 text-sm font-medium text-[var(--color-ink)] transition hover:opacity-90 disabled:opacity-60"
      >
        {status === "submitting" && <Loader2 size={14} className="animate-spin" />}
        {status === "success" && <CheckCircle2 size={14} />}
        {status === "submitting" ? "Adding…" : status === "success" ? "Added!" : "Add booking"}
      </button>
    </form>
  );
}
