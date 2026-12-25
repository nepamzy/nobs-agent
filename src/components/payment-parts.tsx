import { T } from "@/lib/i18n/language-context";

const parts = [
  { share: 45, when: "when work starts", tone: "bg-brand text-on-brand dark:bg-lilac dark:text-on-lilac" },
  { share: 35, when: "when it is built", tone: "bg-lilac text-on-lilac dark:bg-brand-soft dark:text-on-brand" },
  { share: 20, when: "when you receive it", tone: "bg-action text-on-action" },
];

/** The three payments of a project, drawn to size. */
export function PaymentParts() {
  return (
    <ul className="grid gap-2.5 sm:grid-cols-[45fr_35fr_20fr] sm:gap-1.5">
      {parts.map((part) => (
        <li key={part.share} className="flex items-center gap-4 sm:block">
          <span
            className={`flex h-12 w-[calc(var(--share)*1%)] shrink-0 items-center rounded-lg px-3 text-lg font-bold tabular-nums sm:h-16 sm:w-full sm:px-4 sm:text-2xl ${part.tone}`}
            style={{ "--share": part.share } as React.CSSProperties}
          >
            {part.share}%
          </span>
          <span className="text-muted sm:mt-2 sm:block">
            <T>{part.when}</T>
          </span>
        </li>
      ))}
    </ul>
  );
}
