"use client";

import Link from "next/link";
import { PageHeader } from "@/components/page-header";
import { useLanguage } from "@/lib/i18n/language-context";

type Role = { id: string; title: string; department: string | null; location: string; type: string };

export function CareersContent({ roles }: { roles: Role[] }) {
  const { tx } = useLanguage();
  return (
    <>
      <PageHeader
        tone="brand"
        title={tx("Work with us")}
        lead={tx("Every open role is on this page. If yours isn’t here, leave your details and we look at them first when something opens.")}
      />
      <div className="wrap section">
        {roles.length > 0 ? (
          <ul className="border-t-2 border-fg">
            {roles.map((role) => (
              <li key={role.id} className="border-b border-line">
                <Link
                  href={`/careers/${role.id}`}
                  className="grid gap-1 py-6 lg:grid-cols-[1.6fr_1fr_auto] lg:items-center lg:gap-10 hover:[&_h2]:underline"
                >
                  <h2 className="text-2xl leading-snug font-bold decoration-2 underline-offset-4">{role.title}</h2>
                  <p className="text-muted">{[role.department, role.location, role.type].filter(Boolean).join(", ")}</p>
                  <span className="link mt-2 justify-self-start lg:mt-0">{tx("See the role")}</span>
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="lead">{tx("There is no open role today.")}</p>
        )}

        <div className="mt-14 flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-2xl font-bold">{tx("Don’t see your role?")}</h2>
            <p className="mt-2 max-w-[56ch] text-muted">
              {tx("Developers, designers and anyone who builds technical work can leave a CV with us.")}
            </p>
          </div>
          <Link href="/careers/worker" className="btn btn-line self-start lg:self-auto">
            {tx("Leave your details")}
          </Link>
        </div>
      </div>
    </>
  );
}
