/** Names with a number and a bar, the highest first. */
export function Ranking({ rows, empty }: { rows: { name: string; visits: number }[]; empty: string }) {
  if (rows.length === 0) return <p className="text-muted">{empty}</p>;
  const most = Math.max(1, rows[0].visits);
  return (
    <ol className="grid gap-3">
      {rows.map((row) => (
        <li key={row.name}>
          <div className="flex items-baseline justify-between gap-4">
            <span className="min-w-0 break-words">{row.name}</span>
            <span className="font-bold tabular-nums">{row.visits.toLocaleString("en-NG")}</span>
          </div>
          <div className="mt-1 h-1.5 rounded-e bg-action" style={{ width: `${(row.visits / most) * 100}%` }} />
        </li>
      ))}
    </ol>
  );
}
