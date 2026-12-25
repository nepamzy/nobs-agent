import type { Metadata } from "next";
import Link from "next/link";
import { AskForTestimonial } from "@/components/admin/ask-for-testimonial";
import { ConfirmSubmit } from "@/components/admin/confirm-submit";
import { SavedForm } from "@/components/saved-form";
import { shortDate } from "@/lib/dates";
import { prisma } from "@/lib/prisma";
import { cleanQuote, personName } from "@/lib/quotes";
import { reviewMessage, reviewUrl } from "@/lib/review-link";
import { whatsappShare } from "@/lib/whatsapp-link";
import { addTestimonial, deleteTestimonial, putTestimonialFirst, showTestimonial } from "./actions";

export const metadata: Metadata = { title: "Testimonials" };

const getTestimonials = () =>
  prisma.testimonial.findMany({
    orderBy: [{ featured: "desc" }, { createdAt: "desc" }],
    include: { client: { select: { id: true, name: true, organization: true } } },
  });

type Row = Awaited<ReturnType<typeof getTestimonials>>[number];

function Quote({ row }: { row: Row }) {
  const { client } = row;
  return (
    <li className="glass rounded-2xl p-5 sm:p-6">
      <p className="max-w-[70ch] whitespace-pre-line">“{cleanQuote(row.quote)}”</p>
      <p className="mt-3">
        <Link href={`/admin/clients/${client.id}`} className="link">
          {personName(client.name)}
        </Link>
        <span className="text-muted">
          {client.organization && `, ${client.organization}`}, {row.rating} of 5 stars, {shortDate(row.createdAt)}
        </span>
      </p>
      {row.featured && <p className="mt-1 font-semibold text-good">This is the big one on the homepage.</p>}
      <div className="mt-4 flex flex-wrap items-center gap-3">
        {!row.approved && (
          <form action={showTestimonial}>
            <input type="hidden" name="id" value={row.id} />
            <input type="hidden" name="show" value="yes" />
            <button type="submit" className="btn btn-action btn-sm">
              Show on the website
            </button>
          </form>
        )}
        {row.approved && !row.featured && (
          <form action={putTestimonialFirst}>
            <input type="hidden" name="id" value={row.id} />
            <button type="submit" className="btn btn-line btn-sm">
              Make it the big one
            </button>
          </form>
        )}
        {row.approved && (
          <form action={showTestimonial}>
            <input type="hidden" name="id" value={row.id} />
            <button type="submit" className="btn btn-line btn-sm">
              Take off the website
            </button>
          </form>
        )}
        <form action={deleteTestimonial}>
          <input type="hidden" name="id" value={row.id} />
          <ConfirmSubmit message="Delete this testimonial for good?" className="link min-h-11 px-2 text-bad">
            Delete
          </ConfirmSubmit>
        </form>
      </div>
    </li>
  );
}

export default async function TestimonialsAdminPage() {
  const [rows, clients] = await Promise.all([
    getTestimonials(),
    prisma.client.findMany({
      where: { OR: [{ userId: null }, { user: { deletedAt: null } }] },
      orderBy: { name: "asc" },
      select: { id: true, name: true, organization: true, user: { select: { phone: true } } },
    }),
  ]);
  const waiting = rows.filter((row) => !row.approved);
  const shown = rows.filter((row) => row.approved);
  const label = (c: { name: string; organization: string | null }) => [c.name, c.organization].filter(Boolean).join(", ");

  return (
    <div className="grid max-w-3xl gap-10">
      <div>
        <h1 className="display-md">Testimonials</h1>
        <p className="mt-2 max-w-[62ch] text-muted">
          What clients say about you. New ones wait here until you put them on the website.
        </p>
      </div>

      <section>
        <h2 className="text-xl font-bold">Waiting for you ({waiting.length})</h2>
        {waiting.length === 0 ? (
          <p className="mt-2 text-muted">Nothing new. Ask a client below, it takes them a minute.</p>
        ) : (
          <ul className="mt-4 grid gap-4">
            {waiting.map((row) => (
              <Quote key={row.id} row={row} />
            ))}
          </ul>
        )}
      </section>

      <section className="glass rounded-2xl p-5 sm:p-6">
        <h2 className="text-xl font-bold">Ask a client for one</h2>
        <p className="mt-1 mb-4 max-w-[62ch] text-muted">
          Each client has their own link. They choose the stars and write a sentence, without an account.
        </p>
        <AskForTestimonial
          clients={clients.map((c) => {
            const link = reviewUrl(c.id);
            return { id: c.id, label: label(c), link, chat: whatsappShare(c.user?.phone, reviewMessage(c.name, link)) };
          })}
        />
      </section>

      <section>
        <h2 className="text-xl font-bold">On the website ({shown.length})</h2>
        <ul className="mt-4 grid gap-4">
          {shown.map((row) => (
            <Quote key={row.id} row={row} />
          ))}
        </ul>
        <details className="mt-5">
          <summary className="link w-fit cursor-pointer py-2">Add one they sent you another way</summary>
          <div className="glass mt-3 rounded-2xl p-5 sm:p-6">
            <SavedForm action={addTestimonial} button="Add to the website" busy="Adding" done="Added." clear>
              <div>
                <label htmlFor="add-client" className="field-label">
                  Client
                </label>
                <select id="add-client" name="id" required defaultValue="" className="input">
                  <option value="" disabled>
                    Choose a client
                  </option>
                  {clients.map((c) => (
                    <option key={c.id} value={c.id}>
                      {label(c)}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label htmlFor="add-quote" className="field-label">
                  Their exact words
                </label>
                <textarea id="add-quote" name="quote" rows={4} minLength={5} maxLength={3000} required className="input" />
              </div>
              <div>
                <label htmlFor="add-rating" className="field-label">
                  Stars
                </label>
                <select id="add-rating" name="rating" defaultValue="5" className="input">
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} of 5
                    </option>
                  ))}
                </select>
              </div>
            </SavedForm>
          </div>
        </details>
      </section>
    </div>
  );
}
