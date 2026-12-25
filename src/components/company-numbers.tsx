import { companyFacts } from "@/lib/company-facts";
import { T } from "@/lib/i18n/language-context";

// Numbers the owner has confirmed. Written into the page, so they are right
// from the first moment and don't count up from zero.
export function CompanyNumbers({ clientCount }: { clientCount: number }) {
  const { referralPartners, reportedSuccessRatePercent } = companyFacts;
  const numbers = [
    { value: `${Math.floor(clientCount / 10) * 10}+`, label: "clients served" },
    {
      value: `${referralPartners.count}${referralPartners.plus ? "+" : ""}`,
      label: "partners across Nigeria",
    },
    {
      value: `${reportedSuccessRatePercent}%`,
      label: "reported project success, measured using a combination of delivery factors",
    },
  ];
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-5 sm:grid-cols-[auto_auto_minmax(0,1fr)] sm:gap-x-10">
      {numbers.map((n) => (
        <div key={n.label} className="flex flex-col-reverse justify-end last:col-span-2 sm:last:col-span-1">
          <dt className="max-w-[28ch] text-muted">
            <T>{n.label}</T>
          </dt>
          <dd className="font-display text-[2.5rem] leading-tight tabular-nums">{n.value}</dd>
        </div>
      ))}
    </dl>
  );
}
