import type { BlogPost } from "@prisma/client";
import { savePost } from "@/app/admin/blog/actions";
import { ImageUpload } from "@/components/admin/image-upload";
import { SavedForm } from "@/components/saved-form";

export function BlogPostForm({ post }: { post?: BlogPost }) {
  return (
    <SavedForm action={savePost} button={post ? "Save changes" : "Save the post"} busy="Saving" done="Saved.">
      {post && <input type="hidden" name="id" value={post.id} />}

      <section className="glass grid gap-5 rounded-2xl p-5 sm:p-6">
        <div>
          <label htmlFor="post-title" className="field-label">
            Title
          </label>
          <input id="post-title" name="title" required maxLength={200} defaultValue={post?.title} className="input" />
        </div>
        <div>
          <label htmlFor="post-excerpt" className="field-label">
            In one or two sentences
          </label>
          <textarea id="post-excerpt" name="excerpt" required rows={2} maxLength={300} defaultValue={post?.excerpt} className="input" />
          <p className="mt-1.5 text-muted">Shown in the list of posts, and when somebody shares the link.</p>
        </div>
        <div>
          <label htmlFor="post-content" className="field-label">
            The post
          </label>
          <textarea id="post-content" name="content" required rows={14} defaultValue={post?.content} className="input" />
          <p className="mt-1.5 text-muted">Leave an empty line between two paragraphs.</p>
        </div>
        <div className="grid gap-5 sm:grid-cols-2">
          <div>
            <label htmlFor="post-type" className="field-label">
              What kind of post is it?
            </label>
            <select id="post-type" name="postType" defaultValue={post?.postType ?? "ARTICLE"} className="input">
              <option value="ARTICLE">Advice or news</option>
              <option value="BUILD_LOG">How we built something</option>
            </select>
          </div>
          <div>
            <label htmlFor="post-category" className="field-label">
              Topic (optional)
            </label>
            <input id="post-category" name="category" maxLength={100} defaultValue={post?.category ?? ""} placeholder="Websites" className="input" />
          </div>
        </div>
        <ImageUpload name="coverImage" label="Picture (optional)" defaultValue={post?.coverImage} folder="nobs-agent/blog" />
      </section>

      <details className="glass rounded-2xl p-5 sm:p-6">
        <summary className="cursor-pointer text-xl font-bold">For Google (optional)</summary>
        <p className="mt-1 text-muted">Leave these empty to use the title and the short text above.</p>
        <div className="mt-5 grid gap-5">
          <div>
            <label htmlFor="post-meta-title" className="field-label">
              Title in the search results
            </label>
            <input id="post-meta-title" name="metaTitle" maxLength={200} defaultValue={post?.metaTitle ?? ""} className="input" />
          </div>
          <div>
            <label htmlFor="post-meta-description" className="field-label">
              Text under it
            </label>
            <textarea id="post-meta-description" name="metaDescription" rows={2} maxLength={300} defaultValue={post?.metaDescription ?? ""} className="input" />
          </div>
        </div>
      </details>

      <label className="flex items-start gap-3 px-1">
        <input type="checkbox" name="published" defaultChecked={post?.published ?? true} className="mt-0.5 h-6 w-6 shrink-0 accent-accent" />
        <span>
          <span className="font-semibold">Show it on the website</span>
          <span className="block text-muted">Without the tick it is a draft that only you see.</span>
        </span>
      </label>
    </SavedForm>
  );
}
