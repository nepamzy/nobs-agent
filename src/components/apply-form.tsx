"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { submitJobApplication } from "@/app/careers/actions";
import { ResumeUpload } from "@/components/resume-upload";
import { useLanguage } from "@/lib/i18n/language-context";

// The value is what we read in the admin, the label what people see.
const heardFrom = [
  { value: "LinkedIn" },
  { value: "Jobberman" },
  { value: "HotNigerianJobs" },
  { value: "MyJobMag" },
  { value: "Jobzilla NG" },
  { value: "Referral from someone", label: "Someone told me about it" },
  { value: "Word of mouth", label: "I heard people talk about it" },
  { value: "Other", label: "Somewhere else" },
];

export function ApplyForm({
  jobId,
  anyRole = false,
}: {
  jobId: string;
  /** For people who leave their details before there is a role. */
  anyRole?: boolean;
}) {
  const { tx } = useLanguage();
  const router = useRouter();
  const [resumeUrl, setResumeUrl] = useState("");
  const [sending, setSending] = useState(false);
  const [problem, setProblem] = useState<string | null>(null);

  async function send(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProblem(null);
    if (!resumeUrl) return setProblem(tx("Attach your CV first."));

    const data = new FormData(event.currentTarget);
    data.set("jobId", jobId);
    data.set("resumeUrl", resumeUrl);
    setSending(true);
    try {
      const result = await submitJobApplication(data);
      if (result.ok) {
        // The button stays busy until the next page is there.
        router.push(new URL(result.statusUrl).pathname);
        return;
      }
      setProblem(tx(result.error));
    } catch {
      setProblem(tx("It did not send. Check your internet and try again."));
    }
    setSending(false);
  }

  return (
    <form onSubmit={send} className="grid gap-5 rounded-3xl bg-tint p-5 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="apply-name" className="field-label">
            {tx("Full name")}
          </label>
          <input id="apply-name" name="name" autoComplete="name" required minLength={2} maxLength={150} className="input" />
        </div>
        <div>
          <label htmlFor="apply-email" className="field-label">
            {tx("Email")}
          </label>
          <input id="apply-email" name="email" type="email" autoComplete="email" required className="input" />
        </div>
        <div>
          <label htmlFor="apply-phone" className="field-label">
            {tx("Phone number")}
          </label>
          <input
            id="apply-phone"
            name="phone"
            type="tel"
            autoComplete="tel"
            required
            minLength={7}
            maxLength={20}
            className="input"
          />
        </div>
        <div>
          <label htmlFor="apply-location" className="field-label">
            {tx("Where you live")}
          </label>
          <input
            id="apply-location"
            name="location"
            required
            minLength={2}
            maxLength={150}
            placeholder={tx("City and country")}
            className="input"
          />
        </div>
      </div>

      <div>
        <label htmlFor="apply-cover-letter" className="field-label">
          {anyRole ? tx("What do you do?") : tx("Why you, for this role?")}
        </label>
        <textarea
          id="apply-cover-letter"
          name="coverLetter"
          required
          minLength={20}
          rows={6}
          placeholder={
            anyRole
              ? tx("What you have made or done, and the work you want")
              : tx("What you have made or done, and why you want this one")
          }
          className="input"
        />
      </div>

      <div>
        <label htmlFor="apply-experience" className="field-label">
          {tx("Your experience (optional)")}
        </label>
        <textarea
          id="apply-experience"
          name="experience"
          rows={3}
          maxLength={2000}
          placeholder={anyRole ? tx("Jobs, projects or skills") : tx("Jobs, projects or skills that fit this role")}
          className="input"
        />
      </div>

      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="apply-portfolio" className="field-label">
            {tx("Link to your work (optional)")}
          </label>
          <input
            id="apply-portfolio"
            name="portfolioUrl"
            type="url"
            maxLength={300}
            placeholder="https://"
            dir="ltr"
            className="input"
          />
        </div>
        <div>
          <label htmlFor="apply-source" className="field-label">
            {tx("How did you hear about us?")}
          </label>
          <select id="apply-source" name="source" required defaultValue="" className="input">
            <option value="" disabled>
              {tx("Choose one")}
            </option>
            {heardFrom.map(({ value, label }) => (
              <option key={value} value={value}>
                {label ? tx(label) : value}
              </option>
            ))}
          </select>
        </div>
      </div>

      <ResumeUpload onUploaded={setResumeUrl} />

      {/* People never see this field. Spam programs fill it in. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      {problem && (
        <p role="alert" className="font-semibold text-bad">
          {problem}
        </p>
      )}

      <button type="submit" disabled={sending} className="btn btn-action">
        {sending ? tx("Sending") : tx("Send application")}
      </button>
    </form>
  );
}
