"use client";

import { useState } from "react";
import { SavedForm } from "@/components/saved-form";
import type { Notice, NoticeMode } from "@/lib/data/notice";
import { saveNotice } from "./actions";

const LONGEST = 110;

export function NoticeForm({
  notice,
  usual,
  pages,
}: {
  notice: Notice;
  usual: string;
  pages: { href: string; label: string }[];
}) {
  const [mode, setMode] = useState<NoticeMode>(notice.mode);
  const [text, setText] = useState(notice.text);

  const choices: { mode: NoticeMode; label: string; more: string }[] = [
    { mode: "usual", label: "The usual notice", more: `“${usual}” It is translated for people who read the site in another language.` },
    { mode: "own", label: "My own words", more: "For an offer, a holiday or news. People who closed the last notice see it again." },
    { mode: "none", label: "No notice", more: "The strip disappears." },
  ];

  return (
    <SavedForm action={saveNotice} button="Put it on the site" busy="Saving" done="Saved. It is on every page now.">
      <fieldset className="grid gap-3">
        <legend className="field-label">What should it say?</legend>
        {choices.map((choice) => (
          <label key={choice.mode} className="flex items-start gap-3">
            <input
              type="radio"
              name="mode"
              value={choice.mode}
              checked={mode === choice.mode}
              onChange={() => setMode(choice.mode)}
              className="mt-0.5 h-6 w-6 shrink-0 accent-accent"
            />
            <span>
              <span className="block font-bold">{choice.label}</span>
              <span className="text-muted">{choice.more}</span>
            </span>
          </label>
        ))}
      </fieldset>

      {/* Kept in the form when hidden, so your words are still there next time. */}
      <div className={mode === "own" ? "grid gap-5" : "hidden"}>
        <div>
          <label htmlFor="notice-text" className="field-label">
            Your notice
          </label>
          <input
            id="notice-text"
            name="text"
            value={text}
            onChange={(event) => setText(event.target.value)}
            required={mode === "own"}
            maxLength={LONGEST}
            placeholder="We are closed from 24 December to 2 January. Book for the new year."
            className="input"
          />
          <p className="mt-1 text-muted">{LONGEST - text.length} letters left. Short ones fit on one line on a phone.</p>
        </div>
      </div>
      <div className={mode === "none" ? "hidden" : ""}>
        <label htmlFor="notice-href" className="field-label">
          Where does it lead?
        </label>
        <select id="notice-href" name="href" defaultValue={notice.href} className="input">
          {pages.map((page) => (
            <option key={page.href} value={page.href}>
              {page.label}
            </option>
          ))}
        </select>
      </div>
    </SavedForm>
  );
}
