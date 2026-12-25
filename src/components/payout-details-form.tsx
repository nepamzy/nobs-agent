"use client";

import { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";
import { getBankList, resolveBankAccount, savePayoutDetails } from "@/app/partner/(dashboard)/actions";

type Bank = { name: string; code: string; slug: string };

/** Bank and account number, then the name on the account to agree to. */
export function PayoutDetailsForm() {
  const [banks, setBanks] = useState<Bank[] | null>(null);
  const [bankCode, setBankCode] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [owner, setOwner] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    getBankList()
      .then(setBanks)
      .catch(() => {
        setBanks([]);
        setProblem("The list of banks did not load. Open this page again in a minute.");
      });
  }, []);

  function details(extra: Record<string, string> = {}) {
    const data = new FormData();
    for (const [name, value] of Object.entries({ bankCode, accountNumber, ...extra })) data.set(name, value);
    return data;
  }

  async function check() {
    setBusy(true);
    setProblem(null);
    const answer = await resolveBankAccount(details()).catch(() => null);
    setBusy(false);
    if (answer?.ok) setOwner(answer.accountName);
    else setProblem(answer?.error ?? "No connection. Check your internet and try again.");
  }

  async function save() {
    setBusy(true);
    setProblem(null);
    const answer = await savePayoutDetails(details({ accountName: owner! })).catch(() => null);
    setBusy(false);
    if (answer?.ok) setSaved(true);
    else setProblem(answer?.error ?? "No connection. Check your internet and try again.");
  }

  if (saved) {
    return (
      <p role="status" className="flex items-center gap-2.5 font-semibold text-good">
        <CheckCircle2 size={22} aria-hidden="true" className="shrink-0" />
        Saved. Your 10% now arrives by itself.
      </p>
    );
  }

  return (
    <div className="grid gap-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="payout-bank" className="field-label">
            Bank
          </label>
          <select
            id="payout-bank"
            value={bankCode}
            onChange={(event) => {
              setBankCode(event.target.value);
              setOwner(null);
            }}
            disabled={!banks}
            className="input"
          >
            <option value="">{banks ? "Choose your bank" : "Loading the banks"}</option>
            {banks?.map((bank) => (
              <option key={bank.code} value={bank.code}>
                {bank.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="payout-account" className="field-label">
            Account number
          </label>
          <input
            id="payout-account"
            value={accountNumber}
            onChange={(event) => {
              setAccountNumber(event.target.value.replace(/\D/g, "").slice(0, 10));
              setOwner(null);
            }}
            inputMode="numeric"
            placeholder="10 digits"
            className="input"
          />
        </div>
      </div>
      <p className="text-muted">
        A normal bank like GTBank, Access, Zenith or UBA works best. Money to OPay, PalmPay or Moniepoint can get
        stuck.
      </p>

      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {problem}
        </p>
      )}

      {owner ? (
        <div className="grid justify-items-start gap-3">
          <p role="status" className="text-lg">
            This account belongs to <strong>{owner}</strong>. Is that you?
          </p>
          <button type="button" onClick={save} disabled={busy} className="btn btn-action">
            {busy ? "Saving" : "Yes, send my money here"}
          </button>
        </div>
      ) : (
        <button
          type="button"
          onClick={check}
          disabled={busy || !bankCode || accountNumber.length !== 10}
          className="btn btn-brand justify-self-start"
        >
          {busy ? "Checking" : "Check the account"}
        </button>
      )}
    </div>
  );
}
