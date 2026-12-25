"use client";

import { useEffect, useId, useRef, useState, type FormEvent, type ReactNode } from "react";
import Link from "next/link";
import { ChevronDown, Paperclip, X } from "lucide-react";
import { AccountModal } from "@/components/account-modal";
import { SentPanel } from "@/components/sent-panel";
import { TermsPanel } from "@/components/terms-panel";
import { WhatsAppLink } from "@/components/whatsapp-link";
import { attachToBooking } from "@/lib/attach-to-booking";
import { AI_AUTOMATION_SERVICE_NAMES, OTHER_SERVICE_OPTION } from "@/lib/booking-budget-options";
import { BOOKING_CURRENCIES, type BookingCurrencyCode } from "@/lib/booking-currencies";
import { budgetChoices, OTHER_BUDGET } from "@/lib/budget-choices";
import { useLanguage } from "@/lib/i18n/language-context";
import { clockIn, localeOf } from "@/lib/dates";
import { callTime, momentOf } from "@/lib/nigeria-time";

const ANOTHER_DAY = "another";
const DAYS_SHOWN = 10;

const meetings = [
  { value: "video", label: "Video call" },
  { value: "phone", label: "Phone call" },
  { value: "in-person", label: "In person, in Kaduna" },
];

const hours = [
  { title: "Morning", times: [7, 8, 9, 10, 11] },
  { title: "Afternoon", times: [12, 13, 14, 15, 16] },
  { title: "Evening", times: [17, 18, 19, 20, 21] },
  { title: "Night", times: [22, 23, 0, 1, 2, 3, 4, 5, 6] },
];

const clock = (hour: number) => `${String(hour).padStart(2, "0")}:00`;

function daysAfter(today: string, count: number): string[] {
  const start = Date.parse(`${today}T00:00:00Z`);
  return Array.from({ length: count }, (_, i) => new Date(start + (i + 1) * 86_400_000).toISOString().slice(0, 10));
}

/** An hour is gone when another call sits less than an hour away from it. */
function isTaken(time: string, taken: string[]): boolean {
  const minutes = (t: string) => Number(t.slice(0, 2)) * 60 + Number(t.slice(3, 5));
  return taken.some((t) => Math.abs(minutes(t) - minutes(time)) < 60);
}

type Problem = { field?: string; text: string };

/** The first thing still missing, in the order the form asks for it. */
function firstProblem(d: Record<string, string>): Problem | null {
  if (!d.serviceInterest) return { field: "serviceInterest", text: "Choose what you need, or “Not sure yet”." };
  if (d.serviceInterest === OTHER_SERVICE_OPTION && (d.serviceOther ?? "").trim().length < 2)
    return { field: "serviceOther", text: "Write what you would like built." };
  if (!d.budgetRange) return { field: "budgetRange", text: "Choose a budget. “Other” lets you write your own." };
  if (d.budgetRange === OTHER_BUDGET && !(d.budgetOther ?? "").trim())
    return { field: "budgetOther", text: "Write the budget you have in mind." };
  if (!d.day) return { field: "day", text: "Choose a day." };
  if (d.day === ANOTHER_DAY && !d.otherDay) return { field: "otherDay", text: "Choose a day." };
  if (!d.time) return { field: "time", text: "Choose a time." };
  if (!d.meetingType) return { field: "meetingType", text: "Choose how we should meet." };
  if ((d.fullName ?? "").trim().length < 2) return { field: "fullName", text: "Write your name." };
  if (!/^\S+@\S+\.\S+$/.test((d.email ?? "").trim()))
    return { field: "email", text: "Write your full email, like name@example.com." };
  if (!d.termsAccepted) return { field: "termsAccepted", text: "Tick this to agree to the terms." };
  return null;
}

const fullDay: Problem = { field: "day", text: "That day is fully booked. Pick another day." };

export function BookingForm({
  today,
  groups,
  nigerian,
  rates,
  start,
}: {
  /** Today in Nigeria, as 2026-12-25. */
  today: string;
  /** Package names under their headings. */
  groups: { title: string; names: string[] }[];
  nigerian: boolean;
  rates: Record<string, number>;
  /** What we already know: from the link they followed or their account. */
  start: { service: string; notes: string; name: string; email: string };
}) {
  const { tx, language } = useLanguage();
  const id = useId();
  const form = useRef<HTMLFormElement>(null);
  const waiting = useRef<Record<string, string> | null>(null);

  const [service, setService] = useState(start.service);
  const [currency, setCurrency] = useState<BookingCurrencyCode>(nigerian ? "NGN" : "USD");
  const [budget, setBudget] = useState(() => onlyChoice(start.service, nigerian ? "NGN" : "USD"));
  const [day, setDay] = useState("");
  const [otherDay, setOtherDay] = useState("");
  const [time, setTime] = useState("");
  const [gone, setGone] = useState<{ day: string; full: boolean; taken: string[] }>({ day: "", full: false, taken: [] });
  const [file, setFile] = useState<File | null>(null);
  const [problem, setProblem] = useState<Problem | null>(null);
  const [sending, setSending] = useState(false);
  const [askAccount, setAskAccount] = useState<{ name: string; email: string } | null>(null);
  const [booked, setBooked] = useState<{ when: string; email: string } | null>(null);

  function onlyChoice(name: string, code: BookingCurrencyCode): string {
    const options = budgetChoices(name, code, rates);
    return options.length === 1 ? options[0] : "";
  }

  const budgets = budgetChoices(service, currency, rates);
  const chosenDay = day === ANOTHER_DAY ? otherDay : day;
  const known = gone.day === chosenDay ? gone : { full: false, taken: [] as string[] };

  // Shows which hours are already taken on the chosen day.
  useEffect(() => {
    if (!chosenDay) return;
    let current = true;
    fetch(`/api/booking?day=${chosenDay}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (current && data) setGone({ day: chosenDay, ...data });
      })
      .catch(() => {});
    return () => {
      current = false;
    };
  }, [chosenDay]);

  function show(found: Problem) {
    setProblem(found);
    if (found.field) form.current?.querySelector<HTMLElement>(`[name="${found.field}"]`)?.focus();
  }

  async function send(booking: Record<string, string>) {
    setSending(true);
    setProblem(null);
    try {
      const res = await fetch("/api/booking", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(booking),
      });
      const answer = (await res.json().catch(() => ({}))) as { error?: string; field?: string; bookingId?: string };
      if (res.status === 401) {
        waiting.current = booking;
        setAskAccount({ name: booking.fullName, email: booking.email });
      } else if (!res.ok) {
        show({ text: answer.error ?? "That did not go through. Try again, or message us on WhatsApp.", field: answer.field });
      } else {
        // The booking is made. A file that fails to upload can be added later from their page.
        if (file && answer.bookingId) await attachToBooking(answer.bookingId, file).catch(() => {});
        setBooked({ when: booking.scheduledFor, email: booking.email });
      }
    } catch {
      show({ text: "No connection. Check your internet and try again." });
    }
    setSending(false);
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const d = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    const found = firstProblem(d) ?? (known.full ? fullDay : null);
    if (found) return show(found);
    void send({
      fullName: d.fullName.trim(),
      email: d.email.trim(),
      serviceInterest: d.serviceInterest === OTHER_SERVICE_OPTION ? d.serviceOther.trim() : d.serviceInterest,
      budgetRange: d.budgetRange === OTHER_BUDGET ? d.budgetOther.trim() : d.budgetRange,
      currency: d.currency,
      meetingType: d.meetingType,
      scheduledFor: `${chosenDay}T${d.time}:00Z`,
      notes: d.notes.trim(),
      website: d.website,
      termsAccepted: d.termsAccepted,
    });
  }

  if (booked) {
    return (
      <SentPanel title={tx("Your call is requested")}>
        <p className="mt-2 text-lg">{tx("{when}, Nigerian time.", { when: callTime(booked.when, "long", localeOf(language)) })}</p>
        <p className="mt-2 text-lg text-muted">
          {tx("We confirm it by email to {email} within one business day.", { email: booked.email })}
        </p>
        <div className="mt-7 flex flex-wrap gap-3">
          <Link href="/dashboard" className="btn btn-action">
            {tx("Open your page")}
          </Link>
          <WhatsAppLink className="btn btn-line" message="Hello NOBS AGENT, I just booked a call." />
        </div>
      </SentPanel>
    );
  }

  const field = (name: string) => ({
    id: `${id}-${name}`,
    name,
    className: "input",
    ...(problem?.field === name ? { "aria-invalid": true, "aria-describedby": `${id}-problem` } : {}),
  });
  const note = (...names: string[]) =>
    problem?.field && names.includes(problem.field) ? (
      <p id={`${id}-problem`} role="alert" className="mt-2 font-semibold text-bad">
        {tx(problem.text)}
      </p>
    ) : null;
  const label = (name: string, text: string) => (
    <label className="field-label" htmlFor={`${id}-${name}`}>
      {tx(text)}
    </label>
  );

  return (
    <>
      <form ref={form} onSubmit={submit} noValidate className="on-paper grid gap-8 rounded-3xl p-5 sm:p-8">
        <Part title={tx("What you need")}>
          <div>
            {label("serviceInterest", "What should we build?")}
            <select
              {...field("serviceInterest")}
              value={service}
              onChange={(e) => {
                setService(e.target.value);
                setBudget(onlyChoice(e.target.value, currency));
              }}
            >
              <option value="" disabled>
                {tx("Choose one")}
              </option>
              <option value="Not sure yet">{tx("Not sure yet")}</option>
              {groups.map((group) => (
                <optgroup key={group.title} label={tx(group.title)}>
                  {group.names.map((name) => (
                    <option key={name} value={name}>
                      {tx(name)}
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup label={tx("AI Automation")}>
                {AI_AUTOMATION_SERVICE_NAMES.map((name) => (
                  <option key={name}>{name}</option>
                ))}
              </optgroup>
              <option value={OTHER_SERVICE_OPTION}>{tx("Something else, I’ll describe it")}</option>
            </select>
            {service === OTHER_SERVICE_OPTION && (
              <input
                {...field("serviceOther")}
                className="input mt-2.5"
                maxLength={150}
                aria-label={tx("What would you like built?")}
                placeholder={tx("What would you like built?")}
              />
            )}
            {note("serviceInterest", "serviceOther")}
          </div>
          <div className="grid gap-4 sm:grid-cols-[1.35fr_1fr]">
            <div>
              {label("budgetRange", "Your budget")}
              <select {...field("budgetRange")} value={budget} onChange={(e) => setBudget(e.target.value)} disabled={!service}>
                <option value="" disabled>
                  {service ? tx("Choose one") : tx("First choose what you need")}
                </option>
                {budgets.map((choice) => (
                  <option key={choice} value={choice}>
                    {tx(choice)}
                  </option>
                ))}
              </select>
              {budget === OTHER_BUDGET && (
                <input
                  {...field("budgetOther")}
                  className="input mt-2.5"
                  maxLength={50}
                  aria-label={tx("Your budget")}
                  placeholder={tx("The amount you have in mind")}
                />
              )}
              {note("budgetRange", "budgetOther")}
            </div>
            <div>
              {label("currency", "Paying in")}
              <select
                {...field("currency")}
                value={currency}
                onChange={(e) => {
                  const next = e.target.value as BookingCurrencyCode;
                  setCurrency(next);
                  setBudget(onlyChoice(service, next));
                }}
              >
                {BOOKING_CURRENCIES.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Part>

        <Part title={tx("When we talk")}>
          <fieldset className="min-w-0">
            <legend className="field-label">{tx("Day")}</legend>
            <div className="scrollbar-none -mx-5 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0">
              {daysAfter(today, DAYS_SHOWN).map((value) => (
                <DayTile key={value} value={value} language={language} checked={day === value} onPick={setDay} />
              ))}
              <label className={`${tile} justify-center px-4 font-semibold whitespace-nowrap`}>
                <input
                  type="radio"
                  name="day"
                  value={ANOTHER_DAY}
                  checked={day === ANOTHER_DAY}
                  onChange={() => setDay(ANOTHER_DAY)}
                  className="sr-only"
                />
                {tx("Another day")}
              </label>
            </div>
            {day === ANOTHER_DAY && (
              <input
                {...field("otherDay")}
                type="date"
                className="input mt-2.5 sm:max-w-64"
                min={daysAfter(today, 1)[0]}
                value={otherDay}
                onChange={(e) => setOtherDay(e.target.value)}
                aria-label={tx("Day")}
              />
            )}
            {note("day", "otherDay") ??
              (known.full && <p className="mt-2 font-semibold text-bad">{tx(fullDay.text)}</p>)}
          </fieldset>

          <div>
            {label("time", "Time, in Nigeria")}
            <select {...field("time")} value={time} onChange={(e) => setTime(e.target.value)}>
              <option value="" disabled>
                {tx("Choose one")}
              </option>
              {hours.map((part) => (
                <optgroup key={part.title} label={tx(part.title)}>
                  {part.times.map(clock).map((value) => {
                    const taken = isTaken(value, known.taken);
                    const shown = hourIn(language, value);
                    return (
                      <option key={value} value={value} disabled={taken}>
                        {taken ? tx("{time}, taken", { time: shown }) : shown}
                      </option>
                    );
                  })}
                </optgroup>
              ))}
            </select>
            {note("time")}
            <AbroadTime day={chosenDay} time={time} language={language} />
          </div>

          <fieldset className="min-w-0">
            <legend className="field-label">{tx("How we meet")}</legend>
            <div className="flex flex-wrap gap-2">
              {meetings.map((m) => (
                <label key={m.value} className="chip relative cursor-pointer">
                  <input type="radio" name="meetingType" value={m.value} className="sr-only" />
                  {tx(m.label)}
                </label>
              ))}
            </div>
            {note("meetingType")}
          </fieldset>
        </Part>

        <Part title={tx("About you")}>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              {label("fullName", "Your name")}
              <input {...field("fullName")} defaultValue={start.name} autoComplete="name" maxLength={100} />
              {note("fullName")}
            </div>
            <div>
              {label("email", "Your email")}
              <input {...field("email")} defaultValue={start.email} type="email" inputMode="email" autoComplete="email" />
              {note("email")}
            </div>
          </div>

          <details className="group rounded-xl border-[1.5px] border-line" open={Boolean(start.notes)}>
            <summary className="flex min-h-13 list-none items-center justify-between gap-3 px-4 py-2 font-semibold [&::-webkit-details-marker]:hidden">
              {tx("Add a note or a file (optional)")}
              <ChevronDown size={20} aria-hidden="true" className="shrink-0 transition-transform group-open:rotate-180" />
            </summary>
            <div className="grid gap-4 px-4 pt-1 pb-4">
              <div>
                {label("notes", "Anything we should know first")}
                <textarea
                  {...field("notes")}
                  rows={4}
                  maxLength={3000}
                  defaultValue={start.notes}
                  placeholder={tx("How it works today, what gives you stress, links we should look at.")}
                />
              </div>
              {file ? (
                <p className="flex items-center gap-2 font-semibold">
                  <Paperclip size={18} aria-hidden="true" className="shrink-0" />
                  <span className="min-w-0 truncate">{file.name}</span>
                  <button
                    type="button"
                    onClick={() => setFile(null)}
                    aria-label={tx("Remove the file")}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg"
                  >
                    <X size={18} aria-hidden="true" />
                  </button>
                </p>
              ) : (
                <label className="btn btn-line btn-sm relative cursor-pointer justify-self-start has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent">
                  <Paperclip size={18} aria-hidden="true" />
                  {tx("Choose a file")}
                  <input type="file" className="sr-only" onChange={(e) => setFile(e.target.files?.[0] ?? null)} />
                </label>
              )}
            </div>
          </details>
        </Part>

        <div className="grid gap-4">
          <div>
            <label className="flex items-start gap-3">
              <input
                type="checkbox"
                name="termsAccepted"
                className="mt-0.5 h-6 w-6 shrink-0 accent-accent"
                {...(problem?.field === "termsAccepted" ? { "aria-invalid": true, "aria-describedby": `${id}-problem` } : {})}
              />
              <span>{tx("I agree to the terms. Booking a call costs nothing.")}</span>
            </label>
            {note("termsAccepted")}
          </div>
          <TermsPanel />
          <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />
          {problem && !problem.field && (
            <p role="alert" className="font-semibold text-bad">
              {tx(problem.text)}
            </p>
          )}
          <button type="submit" disabled={sending} className="btn btn-action">
            {sending ? tx("Sending") : tx("Book the call")}
          </button>
        </div>
      </form>

      <AccountModal
        person={askAccount}
        onClose={() => setAskAccount(null)}
        onReady={() => {
          setAskAccount(null);
          if (waiting.current) void send(waiting.current);
        }}
      />
    </>
  );
}

function Part({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="grid gap-4">
      <h2 className="text-xl font-bold">{title}</h2>
      {children}
    </section>
  );
}

const tile =
  "relative flex min-h-[5.25rem] min-w-[4.25rem] shrink-0 cursor-pointer flex-col items-center rounded-xl py-2 shadow-[inset_0_0_0_1.5px_var(--color-edge)] has-checked:bg-(--chip-on) has-checked:text-(--chip-on-text) has-checked:shadow-none has-focus-visible:outline-3 has-focus-visible:outline-offset-2 has-focus-visible:outline-accent";

function DayTile({
  value,
  language,
  checked,
  onPick,
}: {
  value: string;
  language: string;
  checked: boolean;
  onPick: (day: string) => void;
}) {
  const date = new Date(`${value}T00:00:00Z`);
  const part = (options: Intl.DateTimeFormatOptions) =>
    new Intl.DateTimeFormat(localeOf(language), { ...options, timeZone: "UTC" }).format(date);
  return (
    <label className={tile}>
      <input
        type="radio"
        name="day"
        value={value}
        checked={checked}
        onChange={() => onPick(value)}
        aria-label={part({ weekday: "long", day: "numeric", month: "long" })}
        className="sr-only"
      />
      <span className="text-[0.9375rem]">{part({ weekday: "short" })}</span>
      <span className="font-display text-[1.625rem] leading-tight">{date.getUTCDate()}</span>
      <span className="text-[0.9375rem]">{part({ month: "short" })}</span>
    </label>
  );
}

function hourIn(language: string, time: string): string {
  return new Intl.DateTimeFormat(localeOf(language), {
    ...clockIn(localeOf(language)),
    timeZone: "UTC",
  }).format(new Date(`2026-01-01T${time}:00Z`));
}

/** For people outside Nigeria: the same moment on their own clock. */
function AbroadTime({ day, time, language }: { day: string; time: string; language: string }) {
  const { tx } = useLanguage();
  if (!day || !time) return null;
  const moment = momentOf(day, time);
  // Minutes behind UTC. Nigeria is one hour ahead of it.
  if (moment.getTimezoneOffset() === -60) return null;
  const local = new Intl.DateTimeFormat(localeOf(language), {
    weekday: "long",
    ...clockIn(localeOf(language)),
  }).format(moment);
  return <p className="mt-2 text-muted">{tx("Where you are, that is {time}.", { time: local })}</p>;
}
