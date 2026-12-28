"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Check, Copy, Download, ExternalLink, Share2 } from "lucide-react";
import type { Post } from "@/lib/data/posts";
import { drawPost } from "./draw-post";

const places = [
  { id: "whatsapp", name: "WhatsApp" },
  { id: "instagram", name: "Instagram" },
  { id: "facebook", name: "Facebook" },
  { id: "linkedin", name: "LinkedIn" },
  { id: "x", name: "X" },
] as const;

type Place = (typeof places)[number]["id"];

type Props = {
  post: Post;
  siteUrl: string;
  phone: string | null;
  /** The ids of the flyers after and before this one, for a swipe. */
  next?: string;
  previous?: string;
};

/** The page's address with the place in it, so Visitors and Leads can tell where people came from. */
function countedLink(siteUrl: string, path: string, place: Place) {
  const url = new URL(path, siteUrl);
  url.searchParams.set("via", place);
  return url.toString();
}

/**
 * Opens the app itself, in a new tab or the app on a phone, with the text or
 * the link already in. A picture can't be passed this way, so it is added there.
 * Instagram has no such link, so its own page opens.
 */
function appLink(place: Place, text: string, link: string) {
  switch (place) {
    case "whatsapp":
      return `https://wa.me/?text=${encodeURIComponent(text)}`;
    case "facebook":
      return `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(link)}`;
    case "linkedin":
      return `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(link)}`;
    case "x":
      return `https://x.com/intent/post?text=${encodeURIComponent(text)}`;
    case "instagram":
      return "https://www.instagram.com/";
  }
}

function textFor({ post, siteUrl, phone }: Props, place: Place) {
  const first = post.kind === "quote" ? [`“${post.text}”`, post.name] : [post.hook, post.text];
  // WhatsApp turns *this* into bold, but only within one line.
  if (place === "whatsapp" && post.kind !== "quote") first[0] = post.hook.replace(/^.+$/gm, "*$&*");
  // Links in an Instagram caption can't be tapped, so the number goes there.
  const last =
    place === "instagram"
      ? [phone && `Message us on WhatsApp: ${phone}`, post.tags.map((tag) => `#${tag}`).join(" ")]
      : [`${post.call}: ${countedLink(siteUrl, post.path, place)}`];
  return [...first, ...last].filter(Boolean).join("\n\n");
}

export function PostMaker(props: Props) {
  const { post, siteUrl, phone, next, previous } = props;
  const router = useRouter();
  const swipeFrom = useRef<number | null>(null);

  // The next flyer is ready before the swipe ends.
  useEffect(() => {
    if (next) router.prefetch(`/admin/share/${next}`);
    if (previous) router.prefetch(`/admin/share/${previous}`);
  }, [router, next, previous]);

  function go(to?: string) {
    if (to) router.push(`/admin/share/${to}`, { scroll: false });
  }

  function swiped(endY: number) {
    const from = swipeFrom.current;
    swipeFrom.current = null;
    if (from === null) return;
    // Up for the next flyer, down for the one before, like Status.
    if (from - endY > 50) go(next);
    else if (endY - from > 50) go(previous);
  }
  const [place, setPlace] = useState<Place>("whatsapp");
  // A flyer the admin uploaded is what they want people to see, so it comes first.
  const [tall, setTall] = useState(!post.ownPicture);
  const [headline, setHeadline] = useState(post.hook);
  const [text, setText] = useState(() => textFor(props, "whatsapp"));
  const [file, setFile] = useState<{ made: File; url: string } | null>(null);
  const [note, setNote] = useState<{ text: string; bad?: boolean } | null>(null);
  const [copied, setCopied] = useState(false);
  const address = siteUrl.replace(/^https?:\/\/(www\.)?/, "").replace(/\/$/, "");

  // Made again a moment after the last change, not on every key.
  useEffect(() => {
    let gone = false;
    let url = "";
    const wait = setTimeout(async () => {
      try {
        const made =
          tall || !post.wide
            ? await drawPost(post, headline.trim() || post.hook, { phone, address })
            : new File([await (await fetch(post.wide)).blob()], `nobs-agent-${post.id}.jpg`, { type: "image/jpeg" });
        if (gone) return;
        url = URL.createObjectURL(made);
        setFile({ made, url });
      } catch {
        if (!gone) setNote({ text: "The picture could not be made. Reload the page and try again.", bad: true });
      }
    }, 250);
    return () => {
      gone = true;
      clearTimeout(wait);
      if (url) URL.revokeObjectURL(url);
    };
  }, [post, tall, headline, phone, address]);

  function choose(next: Place) {
    // Keeps what was typed unless it is still our own text.
    if (text === textFor(props, place)) setText(textFor(props, next));
    else setText(text.replace(countedLink(siteUrl, post.path, place), countedLink(siteUrl, post.path, next)));
    setPlace(next);
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
      return true;
    } catch {
      setNote({ text: "Your browser did not allow copying. Hold the text and copy it yourself.", bad: true });
      return false;
    }
  }

  const placeName = places.find((p) => p.id === place)?.name ?? "";
  const openLink = appLink(place, text, countedLink(siteUrl, post.path, place));

  async function share() {
    if (!file) return;
    setNote(null);
    const pack = { files: [file.made], text };
    if (!navigator.canShare?.(pack)) {
      // On a computer: the picture is saved, the text copied, and the app opened.
      await navigator.clipboard?.writeText(text).catch(() => {});
      const save = document.createElement("a");
      save.href = file.url;
      save.download = file.made.name;
      save.click();
      window.open(openLink, "_blank", "noopener,noreferrer");
      setNote({
        text: `The picture is downloaded and the text copied. Add the picture in ${placeName}, and paste the text if it is missing.`,
      });
      return;
    }
    // Some apps take the picture and drop the text, so it is copied as well.
    await navigator.clipboard?.writeText(text).catch(() => {});
    try {
      await navigator.share(pack);
      setNote({ text: "If the text is missing in the app, paste it. It is already copied." });
    } catch (error) {
      if ((error as Error).name !== "AbortError") {
        setNote({ text: "That did not work. Download the picture and copy the text instead.", bad: true });
      }
    }
  }

  return (
    <div className="grid gap-x-12 gap-y-8 lg:grid-cols-[22rem_1fr]">
      <div>
        <div
          className={`touch-pan-x overflow-hidden rounded-2xl border border-line bg-tint select-none ${tall || !post.wide ? "aspect-[4/5]" : post.ownPicture ? "aspect-[4/5]" : "aspect-[1200/670]"}`}
          onTouchStart={(e) => (swipeFrom.current = e.touches[0].clientY)}
          onTouchEnd={(e) => swiped(e.changedTouches[0].clientY)}
          onPointerDown={(e) => e.pointerType === "mouse" && (swipeFrom.current = e.clientY)}
          onPointerUp={(e) => e.pointerType === "mouse" && swiped(e.clientY)}
        >
          {file && (
            // eslint-disable-next-line @next/next/no-img-element -- made in this browser, so there is nothing to optimise
            <img src={file.url} alt={`The picture for ${post.name}`} className="h-full w-full object-contain" />
          )}
        </div>
        {(next || previous) && (
          <div className="mt-3 flex items-center justify-between gap-2">
            <button type="button" className="chip" onClick={() => go(previous)} disabled={!previous}>
              <ArrowDown size={16} aria-hidden="true" />
              Flyer before
            </button>
            <span className="text-sm text-muted">Swipe up for the next</span>
            <button type="button" className="chip" onClick={() => go(next)} disabled={!next}>
              <ArrowUp size={16} aria-hidden="true" />
              Next flyer
            </button>
          </div>
        )}
        {post.wide && (
          <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Shape of the picture">
            <button type="button" className="chip" aria-pressed={tall} onClick={() => setTall(true)}>
              Tall, for Status and feeds
            </button>
            <button type="button" className="chip" aria-pressed={!tall} onClick={() => setTall(false)}>
              {post.ownPicture ? "Your flyer as it is" : "Wide, only the poster"}
            </button>
          </div>
        )}
        {tall && post.kind !== "quote" && (
          <div className="mt-5">
            <label htmlFor="post-headline" className="field-label">
              Words on the picture
            </label>
            <textarea
              id="post-headline"
              value={headline}
              rows={3}
              maxLength={90}
              onChange={(e) => setHeadline(e.target.value)}
              className="input"
            />
          </div>
        )}
      </div>

      <div>
        <fieldset>
          <legend className="field-label">Where will you post it?</legend>
          <div className="mt-1 flex flex-wrap gap-2">
            {places.map(({ id, name }) => (
              <button key={id} type="button" className="chip" aria-pressed={id === place} onClick={() => choose(id)}>
                {name}
              </button>
            ))}
          </div>
        </fieldset>

        <label htmlFor="post-text" className="field-label mt-6">
          Text under the picture
        </label>
        <textarea
          id="post-text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          rows={12}
          className="input min-h-64"
        />
        <p className="mt-2 text-muted">
          {place === "instagram"
            ? "Links can’t be tapped in an Instagram caption, so this one has your number instead."
            : `People who tap this link are counted under ${placeName} on the Visitors page and on their lead.`}
        </p>

        <div className="mt-6 flex flex-wrap gap-3">
          <button type="button" onClick={share} disabled={!file} className="btn btn-action">
            <Share2 size={20} aria-hidden="true" />
            Share it
          </button>
          <a
            href={file?.url}
            download={file?.made.name}
            aria-disabled={!file}
            className="btn btn-line"
          >
            <Download size={20} aria-hidden="true" />
            Download the picture
          </a>
          <a href={openLink} target="_blank" rel="noopener noreferrer" className="btn btn-line">
            <ExternalLink size={20} aria-hidden="true" />
            Open {placeName}
          </a>
          <button type="button" onClick={copy} className="btn btn-line">
            {copied ? <Check size={20} aria-hidden="true" /> : <Copy size={20} aria-hidden="true" />}
            {copied ? "Copied" : "Copy the text"}
          </button>
        </div>
        <p className="mt-3 text-muted">
          On a phone, Share it opens the list of your apps with the picture and the text, so pick {placeName} there.
          Open {placeName} goes straight to it with the text{place === "instagram" ? "" : " or the link"}, and you add the
          picture there.
        </p>
        {note && (
          <p role="status" className={`mt-4 font-semibold ${note.bad ? "text-bad" : "text-good"}`}>
            {note.text}
          </p>
        )}
      </div>
    </div>
  );
}
