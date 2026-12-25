import { Check, CheckCheck } from "lucide-react";
import { T } from "@/lib/i18n/language-context";

export function MessageTicks({
  deliveredAt,
  readAt,
}: {
  deliveredAt: Date | null;
  readAt: Date | null;
}) {
  const Icon = readAt || deliveredAt ? CheckCheck : Check;
  return (
    <>
      <Icon size={13} aria-hidden="true" className={readAt ? "text-violet" : "text-muted"} />
      <span className="sr-only">
        <T>{readAt ? "Seen" : deliveredAt ? "Delivered" : "Sent"}</T>
      </span>
    </>
  );
}
