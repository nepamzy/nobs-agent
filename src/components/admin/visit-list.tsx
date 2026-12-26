import type { Visit } from "@/lib/visitors";

const clock = new Intl.DateTimeFormat("en-NG", { hour: "numeric", minute: "2-digit", hour12: true, timeZone: "Africa/Lagos" });

function stayed(seconds: number | null): string {
  if (seconds === null) return "time not known";
  if (seconds < 60) return `${seconds} sec`;
  const minutes = Math.floor(seconds / 60);
  return seconds % 60 ? `${minutes} min ${seconds % 60} sec` : `${minutes} min`;
}

/** How many visits show before the rest is folded away. */
const FIRST = 20;

function Visits({ visits }: { visits: Visit[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {visits.map((visit) => (
        <li key={visit.id}>
          <details>
            <summary className="flex min-h-14 cursor-pointer flex-wrap items-center justify-between gap-x-4 py-2">
              <span>
                <span className="font-bold tabular-nums">{clock.format(visit.startedAt)}</span>
                <span className="text-muted">
                  {[
                    visit.device === "mobile" ? " on a phone" : " on a computer",
                    visit.from && `from ${visit.from}`,
                    `${visit.pages.length} ${visit.pages.length === 1 ? "page" : "pages"}`,
                  ]
                    .filter(Boolean)
                    .join(", ")}
                </span>
              </span>
              <span className="font-bold tabular-nums">
                {visit.seconds === null ? "" : "stayed "}
                {stayed(visit.seconds)}
              </span>
            </summary>
            <ul className="pb-3 ps-4">
              {visit.pages.map((page) => (
                <li key={page.id} className="flex justify-between gap-4 py-1">
                  <span className="min-w-0 break-words">
                    <span className="text-muted tabular-nums">{clock.format(page.at)}</span> {page.name}
                  </span>
                  <span className="shrink-0 tabular-nums">{stayed(page.seconds)}</span>
                </li>
              ))}
            </ul>
          </details>
        </li>
      ))}
    </ul>
  );
}

export function VisitList({ visits }: { visits: Visit[] }) {
  if (visits.length === 0) return <p className="mt-3 text-muted">Nobody came on this day.</p>;
  return (
    <div className="mt-3">
      <Visits visits={visits.slice(0, FIRST)} />
      {visits.length > FIRST && (
        <details className="mt-3">
          <summary className="link flex min-h-11 w-fit cursor-pointer items-center">
            {visits.length - FIRST} earlier
          </summary>
          <Visits visits={visits.slice(FIRST)} />
        </details>
      )}
    </div>
  );
}
