import type { SharePost } from "@prisma/client";
import { resetFlyer, saveFlyer } from "@/app/admin/share/actions";
import { ImageUpload } from "@/components/admin/image-upload";
import { SavedForm } from "@/components/saved-form";
import type { Post } from "@/lib/data/posts";

/**
 * Changes one post's flyer for good: the words on it, the words under it, or a
 * flyer of the admin's own. What is left empty stays as the post's own.
 */
export function FlyerForm({ post, changed, own }: { post: Post; changed?: SharePost; own: Post }) {
  return (
    <section className="glass grid gap-5 rounded-2xl p-5 sm:p-6">
      <div>
        <h2 className="text-xl font-bold">Change this flyer</h2>
        <p className="mt-1 max-w-[65ch] text-muted">
          What you save here stays on this post each time you come back. Leave a box empty to keep the words shown
          in it.
        </p>
      </div>
      <SavedForm action={saveFlyer} button="Save the flyer" busy="Saving" done="Saved. The flyer above uses it now.">
        <input type="hidden" name="id" value={post.id} />
        <div className="grid gap-5">
          {post.kind !== "quote" && (
            <div>
              <label htmlFor="flyer-headline" className="field-label">
                Words on the flyer
              </label>
              <textarea
                id="flyer-headline"
                name="headline"
                rows={3}
                maxLength={90}
                defaultValue={changed?.headline ?? ""}
                placeholder={own.hook}
                className="input"
              />
            </div>
          )}
          <div>
            <label htmlFor="flyer-text" className="field-label">
              {post.kind === "quote" ? "The client’s words" : "Words under the picture"}
            </label>
            <textarea
              id="flyer-text"
              name="text"
              rows={4}
              defaultValue={changed?.text ?? ""}
              placeholder={own.text}
              className="input min-h-28 [field-sizing:content]"
            />
            <p className="mt-1.5 text-muted">Also the start of the text people read under the post.</p>
          </div>
          {post.kind !== "quote" && (
            <div>
              <ImageUpload
                name="picture"
                label="Your own flyer (optional)"
                defaultValue={changed?.picture}
                folder="nobs-agent/flyers"
              />
              <p className="mt-2 text-muted">
                Made in Canva or anywhere else. It is shared as it is, and it also goes inside the tall picture.
              </p>
            </div>
          )}
        </div>
      </SavedForm>
      {changed && (
        <SavedForm
          action={resetFlyer}
          button="Go back to our own flyer"
          busy="Going back"
          done="Back to our own flyer."
          look="btn-line"
          ask="Remove your words and your flyer from this post?"
        >
          <input type="hidden" name="id" value={post.id} />
        </SavedForm>
      )}
    </section>
  );
}
