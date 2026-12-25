import { useId, type ReactNode } from "react";
import { MessageAttachment } from "@/components/message-attachment";
import { When } from "@/components/when";
import { T } from "@/lib/i18n/language-context";

export type ChatLine = {
  id: string;
  /** Written by the person looking at the page. */
  mine: boolean;
  who: string;
  body: string;
  at: Date;
  attachmentUrl?: string | null;
  attachmentName?: string | null;
  /** Sent, delivered, seen. */
  ticks?: ReactNode;
};

// What the actions save as the text of a message that is only a file.
const FILE_ONLY = "(attachment)";

/** Messages back and forth, newest at the bottom and in view. */
export function Conversation({ lines, empty }: { lines: ChatLine[]; empty: string }) {
  const name = useId();
  if (lines.length === 0) {
    return (
      <p className="text-muted">
        <T>{empty}</T>
      </p>
    );
  }
  return (
    // Turned upside down with one child, so it opens scrolled to the end.
    <div
      className="flex max-h-[34rem] flex-col-reverse overflow-y-auto"
      tabIndex={0}
      role="group"
      aria-labelledby={name}
    >
      <span id={name} hidden>
        <T>Messages</T>
      </span>
      <ol className="grid gap-3">
        {lines.map((line) => (
          <li
            key={line.id}
            className={`w-fit max-w-[88%] rounded-2xl px-4 py-3 sm:max-w-[80%] ${
              line.mine ? "on-brand justify-self-end rounded-ee-md" : "rounded-es-md bg-field-strong"
            }`}
          >
            {!line.mine && <p className="font-bold">{line.who}</p>}
            {(line.body !== FILE_ONLY || !line.attachmentUrl) && (
              <p dir="auto" className="whitespace-pre-line [overflow-wrap:anywhere]">
                {line.body}
              </p>
            )}
            {line.attachmentUrl && line.attachmentName && (
              <MessageAttachment url={line.attachmentUrl} name={line.attachmentName} />
            )}
            <p className="mt-1 flex items-center gap-1.5 text-sm text-muted">
              <When at={line.at} as="day and time" />
              {line.ticks}
            </p>
          </li>
        ))}
      </ol>
    </div>
  );
}
