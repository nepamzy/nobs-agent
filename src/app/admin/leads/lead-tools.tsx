"use client";

import { Phone } from "lucide-react";
import type { LeadStatus } from "@prisma/client";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";
import { markContacted, setLeadStatus } from "./actions";

export function LeadContact({ id, chat, phone, isNew }: { id: string; chat: string; phone: string; isNew: boolean }) {
  const contacted = () => {
    if (isNew) void markContacted(id);
  };
  return (
    <div className="flex flex-wrap gap-3">
      <a href={chat} target="_blank" rel="noopener noreferrer" onClick={contacted} className="btn btn-brand btn-sm">
        <WhatsAppIcon size={18} />
        Message on WhatsApp
      </a>
      <a href={`tel:+${phone}`} onClick={contacted} className="btn btn-line btn-sm">
        <Phone size={18} aria-hidden="true" />
        Call
      </a>
    </div>
  );
}

const labels: Record<LeadStatus, string> = {
  NEW: "New",
  CONTACTED: "Contacted",
  WON: "Became a client",
  CLOSED: "Closed",
};

export function LeadStatusPicker({ id, status }: { id: string; status: LeadStatus }) {
  return (
    <form action={setLeadStatus}>
      <input type="hidden" name="id" value={id} />
      <label className="flex items-center gap-2 text-muted">
        Status
        <select
          key={status}
          name="status"
          defaultValue={status}
          onChange={(event) => event.currentTarget.form?.requestSubmit()}
          className="input min-h-11! w-auto! py-1.5!"
        >
          {Object.entries(labels).map(([value, label]) => (
            <option key={value} value={value}>
              {label}
            </option>
          ))}
        </select>
      </label>
    </form>
  );
}
