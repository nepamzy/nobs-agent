"use client";

import { useState } from "react";
import { CopyLink } from "@/components/copy-link";
import { WhatsAppIcon } from "@/components/icons/whatsapp-icon";

export type AskableClient = { id: string; label: string; link: string; chat: string };

/** Picks a client and gives the link they can write on, without an account. */
export function AskForTestimonial({ clients }: { clients: AskableClient[] }) {
  const only = clients.length === 1 ? clients[0] : null;
  const [id, setId] = useState("");
  const client = only ?? clients.find((c) => c.id === id);

  return (
    <div className="grid gap-4">
      {!only && (
        <div>
          <label htmlFor="ask-client" className="field-label">
            Who do you want to ask?
          </label>
          <select id="ask-client" value={id} onChange={(event) => setId(event.target.value)} className="input">
            <option value="">Choose a client</option>
            {clients.map((c) => (
              <option key={c.id} value={c.id}>
                {c.label}
              </option>
            ))}
          </select>
        </div>
      )}
      {client && (
        <>
          <a href={client.chat} target="_blank" rel="noopener noreferrer" className="btn btn-brand btn-sm justify-self-start">
            <WhatsAppIcon size={18} />
            Ask on WhatsApp
          </a>
          <div>
            <p className="field-label">Or send them this link</p>
            <CopyLink link={client.link} label="Testimonial link" />
          </div>
        </>
      )}
    </div>
  );
}
