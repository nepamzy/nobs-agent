"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronRight, Search } from "lucide-react";

export type ClientRow = { id: string; name: string; about: string; contact: string };

export function ClientList({ clients }: { clients: ClientRow[] }) {
  const [query, setQuery] = useState("");
  const words = query.trim().toLowerCase();
  const found = words
    ? clients.filter((c) => `${c.name} ${c.about} ${c.contact}`.toLowerCase().includes(words))
    : clients;

  return (
    <div className="mt-6">
      <div className="relative max-w-xl">
        <Search size={20} aria-hidden="true" className="absolute start-4 top-1/2 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder="A name, a business, an email or a number"
          aria-label="Search clients"
          className="input ps-12"
        />
      </div>
      {found.length === 0 ? (
        <p className="mt-5 text-muted">{words ? "No client matches that." : "No clients yet."}</p>
      ) : (
        <ul className="glass mt-5 divide-y divide-line rounded-2xl">
          {found.map((client) => (
            <li key={client.id}>
              <Link href={`/admin/clients/${client.id}`} className="group flex items-center gap-4 px-5 py-4 sm:px-6">
                <span className="min-w-0 flex-1">
                  <span className="block font-bold group-hover:underline">{client.name}</span>
                  {client.about && <span className="block text-muted">{client.about}</span>}
                  <span className="block break-words text-muted">{client.contact}</span>
                </span>
                <ChevronRight size={22} aria-hidden="true" className="shrink-0 text-muted" />
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
