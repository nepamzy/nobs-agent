import { cameFrom } from "@/lib/came-from";
import { countEvent } from "@/lib/count-event";

// Sends a name and WhatsApp number to /api/leads. Used by the short form and
// by the planner.

export type LeadField = "name" | "phone";

export type LeadInput = {
  name: string;
  phone: string;
  business?: string;
  needs?: string[];
  timing?: string;
  message?: string;
  service?: string;
  page?: string;
  via?: string;
  /** The hidden field that only bots fill in. */
  website?: string;
};

export type LeadResult = { ok: true } | { ok: false; error: string; field?: LeadField };

export async function sendLead(input: LeadInput): Promise<LeadResult> {
  if (input.name.length < 2) return { ok: false, error: "Write your name.", field: "name" };
  try {
    const res = await fetch("/api/leads", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...input, via: input.via ?? cameFrom() ?? undefined }),
    });
    if (res.ok) {
      countEvent("generate_lead", { page: input.page ?? "" });
      return { ok: true };
    }
    const body = (await res.json().catch(() => ({}))) as { error?: string; field?: LeadField };
    return {
      ok: false,
      error: body.error ?? "We couldn’t save that just now. Try again, or message us on WhatsApp.",
      field: body.field,
    };
  } catch {
    return { ok: false, error: "No connection. Check your internet and try again." };
  }
}
