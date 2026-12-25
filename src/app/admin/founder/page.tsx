import type { Metadata } from "next";
import Link from "next/link";
import { ImageUpload } from "@/components/admin/image-upload";
import { SavedForm } from "@/components/saved-form";
import { getFounder } from "@/lib/data/founder";
import { saveFounder } from "./actions";

export const metadata: Metadata = { title: "Founder" };

export default async function AdminFounderPage() {
  const founder = await getFounder();

  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <h1 className="display-md">Founder</h1>
        <p className="mt-1 text-muted">
          Your name, photo and links, as they show on the homepage and on{" "}
          <Link href="/about" className="link">
            About
          </Link>
          .
        </p>
      </div>
      <section className="glass rounded-2xl p-5 sm:p-6">
        <SavedForm action={saveFounder} button="Save" busy="Saving" done="Saved. It is on the website now.">
          <div>
            <label htmlFor="founder-name" className="field-label">
              Name
            </label>
            <input id="founder-name" name="name" required maxLength={150} defaultValue={founder.name} className="input" />
          </div>
          <ImageUpload name="photoUrl" label="Photo" defaultValue={founder.photoUrl} folder="nobs-agent/founder" />
          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label htmlFor="founder-github" className="field-label">
                GitHub (optional)
              </label>
              <input
                id="founder-github"
                name="githubUrl"
                defaultValue={founder.githubUrl ?? ""}
                placeholder="github.com/name"
                className="input"
              />
            </div>
            <div>
              <label htmlFor="founder-linkedin" className="field-label">
                LinkedIn (optional)
              </label>
              <input
                id="founder-linkedin"
                name="linkedinUrl"
                defaultValue={founder.linkedinUrl ?? ""}
                placeholder="linkedin.com/in/name"
                className="input"
              />
            </div>
          </div>
        </SavedForm>
      </section>
    </div>
  );
}
