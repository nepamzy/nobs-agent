"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { SentPanel } from "@/components/sent-panel";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { CURRENCIES } from "@/lib/currencies-data";
import { fromMinorUnits, readableAmount, toMinorUnits } from "@/lib/booking-currencies";
import { useLanguage } from "@/lib/i18n/language-context";

const FLUTTERWAVE_KEY = process.env.NEXT_PUBLIC_FLUTTERWAVE_PUBLIC_KEY;

type Provider = "paystack" | "flutterwave";
type Payment = { provider: Provider; reference: string };

declare global {
  interface Window {
    FlutterwaveCheckout?: (config: {
      public_key: string;
      tx_ref: string;
      amount: number;
      currency: string;
      payment_options?: string;
      customer: { email: string; name: string };
      customizations?: { title?: string; description?: string };
      callback: (data: { transaction_id: string | number; status: string }) => void;
      onclose: () => void;
    }) => { close?: () => void } | undefined;
  }
}

function loadFlutterwave(): Promise<void> {
  if (window.FlutterwaveCheckout) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.flutterwave.com/v3.js";
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Flutterwave did not load"));
    };
    document.body.appendChild(script);
  });
}

/** Flutterwave wants another reference for every try. */
const newReference = (bookingId: string) => `nobs-${bookingId}-${Date.now()}`;

async function post(address: string, body: object) {
  const answer = await fetch(address, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  return answer.json();
}

// Paying for a project, in one go or in parts. Naira goes to Paystack's own
// page and comes back here with ?verify=<reference>. Every other currency, or
// naira by choice, opens Flutterwave's window. Either way the server asks the
// provider what was really paid before anything counts.
export function PayBox({
  bookingId,
  name,
  email,
  currency,
  minimum,
  remaining,
  deposit,
  reference,
}: {
  bookingId: string;
  name: string;
  email: string;
  currency: string;
  /** Amounts in kobo, cents and so on. */
  minimum: number;
  remaining: number;
  /** The first payment is still to come. */
  deposit: boolean;
  /** Set when Paystack has just sent the client back. */
  reference?: string;
}) {
  const { tx } = useLanguage();
  const router = useRouter();
  const money = (amount: number) => readableAmount(amount, currency);

  const [stage, setStage] = useState<"choose" | "checking" | "received" | "unsure">(reference ? "checking" : "choose");
  const [payment, setPayment] = useState<Payment | null>(reference ? { provider: "paystack", reference } : null);
  const [provider, setProvider] = useState<Provider>(currency === "NGN" ? "paystack" : "flutterwave");
  const [part, setPart] = useState<"first" | "all" | "other">(deposit && minimum < remaining ? "first" : "all");
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  const confirm = useCallback(
    async ({ provider, reference }: Payment) => {
      const answer = await (provider === "paystack"
        ? post("/api/paystack/verify", { reference, bookingId })
        : post("/api/flutterwave/verify", { transactionId: reference, bookingId })
      ).catch(() => null);
      setBusy(false);
      if (!answer?.ok) return setStage("unsure");
      setStage("received");
      // The reference leaves the address, and the amounts are read again.
      router.replace(`/pay/${bookingId}`, { scroll: false });
      router.refresh();
    },
    [bookingId, router],
  );

  const asked = useRef(false);
  useEffect(() => {
    if (!reference || asked.current) return;
    asked.current = true;
    void confirm({ provider: "paystack", reference });
  }, [reference, confirm]);

  function backToChoice() {
    setStage("choose");
    setPayment(null);
    setProblem(null);
    // After a first payment, "First payment" is no longer one of the choices.
    setPart(deposit && minimum < remaining ? "first" : "all");
    setTyped("");
    if (reference) router.replace(`/pay/${bookingId}`, { scroll: false });
  }

  if (stage === "checking") {
    return (
      <div role="status" className="on-paper rounded-3xl p-6 sm:p-8">
        <p className="text-2xl font-bold">{tx("Checking your payment")}</p>
        <p className="mt-2 text-lg text-muted">{tx("Keep this page open. It takes a few seconds.")}</p>
      </div>
    );
  }

  if (stage === "unsure" && payment) {
    return (
      <div role="alert" className="on-paper rounded-3xl p-6 sm:p-8">
        <p className="text-2xl font-bold">{tx("We can’t confirm this payment yet")}</p>
        <p className="mt-2 text-lg text-muted">
          {tx("If money left your account, don’t pay again. It can take a few minutes to reach us.")}
        </p>
        <div className="mt-6 grid gap-3">
          <button
            type="button"
            onClick={() => {
              setStage("checking");
              void confirm(payment);
            }}
            className="btn btn-action"
          >
            {tx("Check again")}
          </button>
          <WhatsAppLink
            className="btn btn-line"
            message="Hello NOBS AGENT, I paid for my project but the website can’t confirm it. Reference: {reference}"
            values={{ reference: payment.reference }}
          >
            {tx("Send us the reference")}
          </WhatsAppLink>
          <button type="button" onClick={backToChoice} className="link min-h-11">
            {tx("I didn’t pay, take me back")}
          </button>
        </div>
      </div>
    );
  }

  if (stage === "received") {
    return (
      <SentPanel title={remaining > 0 ? tx("Payment received") : tx("Paid in full")}>
        <p className="mt-2 text-lg text-muted">
          {tx("Thank you, {name}. Your receipt is on its way to {email}.", { name: name.trim().split(/\s+/)[0], email })}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn btn-action">
            {tx("Open your page")}
          </Link>
          {remaining > 0 && (
            <button type="button" onClick={backToChoice} className="btn btn-line">
              {tx("Pay another part")}
            </button>
          )}
        </div>
      </SentPanel>
    );
  }

  if (remaining <= 0) {
    return (
      <div className="on-paper rounded-3xl p-6 sm:p-8">
        <p className="text-2xl font-bold">{tx("Paid in full")}</p>
        <p className="mt-2 text-lg text-muted">{tx("Thank you. There is nothing left to pay.")}</p>
        <Link href="/dashboard" className="btn btn-action mt-6">
          {tx("Open your page")}
        </Link>
      </div>
    );
  }

  if (provider === "flutterwave" && !FLUTTERWAVE_KEY) {
    return (
      <div className="on-paper rounded-3xl p-6 sm:p-8">
        <p className="text-2xl font-bold">{tx("Pay with our help")}</p>
        <p className="mt-2 text-lg text-muted">
          {tx("Paying in this currency is not open on the website yet. Message us and we send you the details.")}
        </p>
        <WhatsAppLink
          className="btn btn-action mt-6"
          message="Hello NOBS AGENT, I want to pay for my project in {currency}. How do I do it?"
          values={{ currency }}
        >
          {tx("Message us on WhatsApp")}
        </WhatsAppLink>
      </div>
    );
  }

  const amount = part === "first" ? minimum : part === "all" ? remaining : toMinorUnits(Number(typed) || 0, currency);

  async function pay(event: FormEvent) {
    event.preventDefault();
    setProblem(null);
    if (amount < minimum) return setProblem(tx("Pay at least {amount}.", { amount: money(minimum) }));
    if (amount > remaining) return setProblem(tx("That is more than what is left, {amount}.", { amount: money(remaining) }));

    setBusy(true);
    try {
      if (provider === "paystack") {
        const answer = await post("/api/paystack/initialize", { bookingId, amountKobo: amount });
        if (answer.ok) {
          // The button stays busy while the browser leaves for Paystack.
          window.location.assign(answer.authorizationUrl);
          return;
        }
        setProblem(tx(answer.error ?? "The payment page did not open. Try again."));
        setBusy(false);
        return;
      }

      await loadFlutterwave();
      const checkout = window.FlutterwaveCheckout!({
        public_key: FLUTTERWAVE_KEY!,
        tx_ref: newReference(bookingId),
        amount: fromMinorUnits(amount, currency),
        currency,
        payment_options: "card, banktransfer, ussd",
        customer: { email, name },
        customizations: { title: "NOBS AGENT", description: "Project payment" },
        callback: (data) => {
          const paid: Payment = { provider: "flutterwave", reference: String(data.transaction_id) };
          checkout?.close?.();
          setPayment(paid);
          setStage("checking");
          void confirm(paid);
        },
        onclose: () => setBusy(false),
      });
    } catch {
      setProblem(tx("The payment page did not open. Check your internet and try again."));
      setBusy(false);
    }
  }

  const company = provider === "paystack" ? "Paystack" : "Flutterwave";
  const symbol = CURRENCIES.find((c) => c.code === currency)?.symbol ?? currency;
  const choices = [
    ...(deposit && minimum < remaining ? ([["first", "First payment", minimum]] as const) : []),
    ["all", deposit ? "The whole amount" : "All that is left", remaining] as const,
    ...(minimum < remaining ? ([["other", "Another amount", null]] as const) : []),
  ];

  return (
    <form onSubmit={pay} noValidate className="on-paper grid gap-5 rounded-3xl p-5 sm:p-8">
      <fieldset className="min-w-0">
        <legend className="text-xl font-bold">{tx("How much do you want to pay now?")}</legend>
        <div className="mt-4 grid gap-2.5">
          {choices.map(([value, label, price]) => (
            <label
              key={value}
              className="flex min-h-14 cursor-pointer items-center gap-3 rounded-xl px-4 py-2 font-semibold shadow-[inset_0_0_0_1.5px_var(--color-edge)] has-checked:shadow-[inset_0_0_0_2.5px_var(--color-fg)] has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent"
            >
              <input
                type="radio"
                name="part"
                value={value}
                checked={part === value}
                onChange={() => {
                  setPart(value);
                  setProblem(null);
                }}
                className="h-5 w-5 shrink-0 accent-[var(--color-fg)] focus-visible:outline-none"
              />
              <span className="flex-1">{tx(label)}</span>
              {price !== null && <span className="tabular-nums">{money(price)}</span>}
            </label>
          ))}
        </div>
      </fieldset>

      {part === "other" && (
        <div>
          <label htmlFor="pay-amount" className="field-label">
            {tx("Amount")}
          </label>
          <div className="relative">
            <span aria-hidden="true" className="absolute inset-y-0 start-4 flex items-center font-semibold text-muted">
              {symbol}
            </span>
            <input
              id="pay-amount"
              inputMode="decimal"
              autoComplete="off"
              autoFocus
              dir="ltr"
              value={typed}
              onChange={(e) => setTyped(e.target.value.replace(/[^\d.]/g, ""))}
              style={{ paddingInlineStart: `${1.6 + symbol.length * 0.72}rem` }}
              className="input text-start"
              aria-describedby="pay-limits"
            />
          </div>
          <p id="pay-limits" className="mt-1.5 text-muted">
            {tx("From {least} to {most}.", { least: money(minimum), most: money(remaining) })}
          </p>
        </div>
      )}

      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {problem}
        </p>
      )}

      <button type="submit" disabled={busy} className="btn btn-action">
        {busy
          ? tx("Opening {company}", { company })
          : amount > 0
            ? tx("Pay {amount}", { amount: money(amount) })
            : tx("Pay")}
      </button>

      <p className="text-muted">
        {tx("By card, bank transfer or USSD, on {company}’s own secure page. Your receipt comes by email.", { company })}
      </p>
      {currency === "NGN" && FLUTTERWAVE_KEY && (
        <button
          type="button"
          onClick={() => setProvider(provider === "paystack" ? "flutterwave" : "paystack")}
          className="link min-h-11 justify-self-start"
        >
          {tx("Pay with {company} instead", { company: provider === "paystack" ? "Flutterwave" : "Paystack" })}
        </button>
      )}
    </form>
  );
}
