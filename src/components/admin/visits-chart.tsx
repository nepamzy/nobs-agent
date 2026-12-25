import Link from "next/link";

const words = (day: string, options: Intl.DateTimeFormatOptions) =>
  new Date(`${day}T00:00:00Z`).toLocaleDateString("en-GB", { ...options, timeZone: "UTC" });

/** 0, 5, 10 … up to just above the highest day. */
function scale(highest: number): number[] {
  const step = [1, 2, 5, 10, 20, 50, 100, 200, 500, 1000, 2000, 5000].find((s) => s * 4 >= highest) ?? 10000;
  const lines = Math.max(1, Math.ceil(highest / step));
  return Array.from({ length: lines + 1 }, (_, i) => i * step);
}

/** One column a day. With `link`, a column opens its day. */
export function VisitsChart({
  days,
  chosen,
  link,
}: {
  days: { day: string; visits: number }[];
  chosen?: string;
  link?: (day: string) => string;
}) {
  if (days.length === 0) return null;
  const lines = scale(Math.max(...days.map((d) => d.visits)));
  const top = lines[lines.length - 1];

  return (
    <div className="flex gap-3">
      <div className="relative h-44 w-7 shrink-0 text-sm text-muted tabular-nums" aria-hidden="true">
        {lines.map((line) => (
          <span key={line} className="absolute end-0 translate-y-1/2" style={{ bottom: `${(line / top) * 100}%` }}>
            {line}
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div className="relative h-44">
          {lines.map((line) => (
            <span
              key={line}
              aria-hidden="true"
              className="absolute inset-x-0 border-t border-line"
              style={{ bottom: `${(line / top) * 100}%` }}
            />
          ))}
          <ol className="absolute inset-0 flex">
            {days.map(({ day, visits }, i) => {
              const on = day === chosen;
              const column = (
                <span
                  className={`block w-full max-w-6 rounded-t ${on ? "bg-accent" : "bg-action group-hover:bg-action-soft"}`}
                  style={{ height: visits ? `max(2px, ${(visits / top) * 100}%)` : 0 }}
                />
              );
              const slot = "flex h-full items-end justify-center px-px";
              const spoken = `${words(day, { day: "numeric", month: "long" })}: ${visits} ${visits === 1 ? "visit" : "visits"}`;
              return (
                <li key={day} className="group relative h-full flex-1">
                  {link ? (
                    <Link href={link(day)} scroll={false} aria-label={spoken} aria-current={on ? "date" : undefined} className={slot}>
                      {column}
                    </Link>
                  ) : (
                    <span className={slot}>
                      <span className="sr-only">{spoken}</span>
                      {column}
                    </span>
                  )}
                  <span
                    aria-hidden="true"
                    className={`pointer-events-none absolute bottom-full z-10 mb-1 hidden rounded-lg bg-fg px-3 py-1.5 whitespace-nowrap text-page shadow-lg group-focus-within:block group-hover:block ${
                      i < days.length / 2 ? "start-0" : "end-0"
                    }`}
                  >
                    <strong className="tabular-nums">{visits}</strong> on{" "}
                    {words(day, { weekday: "short", day: "numeric", month: "short" })}
                  </span>
                </li>
              );
            })}
          </ol>
        </div>
        <div className="mt-2 flex justify-between text-sm text-muted" aria-hidden="true">
          {[0, Math.floor(days.length / 2), days.length - 1].map((i) => (
            <span key={i}>{words(days[i].day, { day: "numeric", month: "short" })}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
