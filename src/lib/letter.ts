import { CLEAR, button, emailShell, esc, panel, paragraph } from "@/lib/email-layout";

/** A paragraph, a small table of facts, or a button. */
type Part = string | { facts: [label: string, value: string][] } | { button: string; href: string };

/**
 * A short email in the company's template, ready for `sendBrevoEmail`. All of it
 * is plain text: whatever people typed is escaped here.
 */
export function letter({
  subject,
  title,
  name,
  parts,
  footerNote,
}: {
  subject: string;
  title: string;
  name: string;
  parts: Part[];
  footerNote: string;
}): { subject: string; htmlContent: string; textContent: string } {
  const hello = `Hi ${name.trim().split(/\s+/)[0] || "there"},`;

  const html = parts.map((part) => {
    if (typeof part === "string") return paragraph(esc(part).replace(/\n/g, "<br />"), 16);
    if ("facts" in part) {
      const rows = part.facts.map(
        ([label, value]) =>
          `<tr><td style="padding: 4px 16px 4px 0; vertical-align: top;">${esc(label)}</td><td style="padding: 4px 0; font-weight: bold; word-break: break-word;">${esc(value)}</td></tr>`,
      );
      return `<div style="padding: 2px 0 18px;">${panel(`<table role="presentation" cellpadding="0" cellspacing="0" style="font-size: 14px;">${rows.join("")}</table>`)}</div>`;
    }
    return `<div style="padding: 2px 0 12px;">${button(esc(part.href), esc(part.button))}${CLEAR}</div>`;
  });

  const text = parts.map((part) => {
    if (typeof part === "string") return part;
    if ("facts" in part) return part.facts.map(([label, value]) => `${label}: ${value}`).join("\n");
    return `${part.button}: ${part.href}`;
  });

  const opening = parts.find((part) => typeof part === "string") ?? title;
  return {
    subject: subject.replace(/[\r\n]+/g, " ").slice(0, 200),
    htmlContent: emailShell({
      preheader: String(opening).replace(/\s+/g, " ").slice(0, 120),
      title: esc(title),
      body: `<tr><td style="padding: 30px 32px 18px;">${paragraph(esc(hello))}${html.join("")}</td></tr>`,
      footerNote,
    }),
    textContent: [hello, ...text, "NOBS AGENT"].join("\n\n"),
  };
}
