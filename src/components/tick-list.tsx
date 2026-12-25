import { Check } from "lucide-react";
import { T } from "@/lib/i18n/language-context";

export function TickList({ items, className = "" }: { items: string[]; className?: string }) {
  return (
    <ul className={`space-y-2.5 ${className}`}>
      {items.map((item) => (
        <li key={item} className="flex gap-3">
          <Check size={20} strokeWidth={2.75} aria-hidden="true" className="mt-0.5 shrink-0 text-good" />
          <T>{item}</T>
        </li>
      ))}
    </ul>
  );
}
