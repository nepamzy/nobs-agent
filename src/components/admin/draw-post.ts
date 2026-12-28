import { WHATSAPP_PATH } from "@/components/icons/whatsapp-icon";
import type { Post } from "@/lib/data/posts";

// Draws the tall picture for WhatsApp Status, Instagram and Facebook in the
// browser: the headline, the poster and how to reach us. No image service and
// no credits, and it always has the current phone number and address on it.

const W = 1080;
const H = 1350;
const SIDE = 72;

const tones = {
  blaze: { paper: "#e4b343", ink: "#12151d" },
  lilac: { paper: "#f6e7c1", ink: "#12151d" },
  brand: { paper: "#12151d", ink: "#ffffff" },
};

type Contact = { phone: string | null; address: string };

/**
 * The name next/font gives our font in this build. Only the first one: the
 * stand-in after it needs Arial, and loading it fails on phones without it.
 */
function font(variable: "ojuju" | "commissioner" | "reenie") {
  const names = getComputedStyle(document.documentElement).getPropertyValue(`--font-${variable}`);
  return `${names.split(",")[0].trim() || "system-ui"}, sans-serif`;
}

function picture(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("The picture did not load."));
    img.src = src;
  });
}

function wrap(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = [];
  for (const paragraph of text.split("\n")) {
    let line = "";
    for (const word of paragraph.split(/\s+/)) {
      const longer = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(longer).width > width) {
        lines.push(line);
        line = word;
      } else line = longer;
    }
    lines.push(line);
  }
  return lines;
}

/** Lines of about the same length, so no single word is left alone at the end. */
function balanced(ctx: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines = wrap(ctx, text, width);
  let best = lines;
  for (let narrow = width; narrow > width * 0.55; narrow -= 16) {
    const tighter = wrap(ctx, text, narrow);
    if (tighter.length > lines.length) break;
    best = tighter;
  }
  return best;
}

/** The biggest size at which the text fits the space. */
function fit(
  ctx: CanvasRenderingContext2D,
  text: string,
  style: (size: number) => string,
  { width, height, from, to, leading }: { width: number; height: number; from: number; to: number; leading: number },
) {
  for (let size = from; ; size -= 2) {
    ctx.font = style(size);
    const lines = balanced(ctx, text, width);
    const tooWide = lines.some((line) => ctx.measureText(line).width > width);
    if (size <= to || (!tooWide && lines.length * size * leading <= height)) return { lines, size, step: size * leading };
  }
}

/** Whole sentences only, as many as fit into this many lines. */
function sentencesThatFit(ctx: CanvasRenderingContext2D, text: string, width: number, most: number): string[] {
  const sentences = text.replace(/\s+/g, " ").match(/[^.!?]+[.!?]+["”]?\s*/g) ?? [text];
  let kept: string[] = [];
  let so = "";
  for (const sentence of sentences) {
    so += sentence;
    const lines = wrap(ctx, so.trim(), width);
    if (lines.length > most) break;
    kept = lines;
  }
  return kept;
}

function contactLine(ctx: CanvasRenderingContext2D, { phone, address }: Contact, ink: string) {
  const body = font("commissioner");
  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  const bottom = H - 70;
  if (phone) {
    ctx.save();
    ctx.translate(SIDE, bottom - 43);
    ctx.scale(2.15, 2.15);
    ctx.fill(new Path2D(WHATSAPP_PATH));
    ctx.restore();
    ctx.font = `700 50px ${body}`;
    ctx.fillText(phone, SIDE + 68, bottom);
    ctx.font = `600 32px ${body}`;
    ctx.textAlign = "right";
    ctx.fillText(address, W - SIDE, bottom - 3);
    ctx.textAlign = "left";
  } else {
    ctx.font = `700 42px ${body}`;
    ctx.fillText(address, SIDE, bottom);
  }
}

/** A headline, a picture across the full width, a few words and how to reach us. */
async function poster(ctx: CanvasRenderingContext2D, post: Post, headline: string, contact: Contact) {
  const { paper, ink } = tones[post.tone];
  const img = post.picture ? await picture(post.picture) : null;
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  const wide = W - 2 * SIDE;
  // Our posters fill the width. Pictures of projects, and flyers the admin
  // uploaded, are shown whole on white.
  const fills = (post.kind === "package" || post.kind === "company") && !post.ownPicture;
  const tall = fills ? Math.round((W * (post.kind === "company" ? 630 : 670)) / 1200) : 567;
  const words = { size: 37, step: 50 };
  ctx.font = `500 ${words.size}px ${font("commissioner")}`;
  const lines = sentencesThatFit(ctx, post.text, wide, 4);
  const rest = 64 + 48 + tall + 44 + lines.length * words.step + 46 + 110;
  const top = fit(ctx, headline, (size) => `800 ${size}px ${font("ojuju")}`, {
    width: wide,
    height: Math.min(330, H - rest),
    from: 112,
    to: 60,
    leading: 1.04,
  });

  // What is left over is shared out above and below, so the picture never floats.
  const used = rest + top.lines.length * top.step;
  const spare = Math.max(0, H - used);
  let y = 64 + spare * 0.4;

  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  ctx.textAlign = "left";
  ctx.font = `800 ${top.size}px ${font("ojuju")}`;
  for (const line of top.lines) {
    ctx.fillText(line, SIDE, y + top.size * 0.8);
    y += top.step;
  }
  y += 48 + spare * 0.15;

  if (img) {
    if (fills) ctx.drawImage(img, 0, y, W, tall);
    else {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, y, W, tall);
      const scale = Math.min(W / img.naturalWidth, tall / img.naturalHeight);
      const w = img.naturalWidth * scale;
      const h = img.naturalHeight * scale;
      ctx.drawImage(img, (W - w) / 2, y + (tall - h) / 2, w, h);
    }
  }
  y += tall + 44 + spare * 0.15;

  ctx.fillStyle = ink;
  ctx.font = `500 ${words.size}px ${font("commissioner")}`;
  for (const line of lines) {
    ctx.fillText(line, SIDE, y + words.size);
    y += words.step;
  }
  contactLine(ctx, contact, ink);
}

/** A client's words, written by hand on a page of the record book. */
async function quote(ctx: CanvasRenderingContext2D, post: Post, contact: Contact) {
  const { paper, ink } = tones[post.tone];
  const mark = await picture("/logo-mark.svg");
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, W, H);

  ctx.drawImage(mark, SIDE - 10, 62, 84, 84);
  ctx.fillStyle = ink;
  ctx.textBaseline = "alphabetic";
  ctx.font = `800 40px ${font("commissioner")}`;
  ctx.fillText("NOBS AGENT", SIDE + 90, 119);

  const page = { x: 66, y: 184, w: W - 132, h: 890 };
  const margin = 104;

  // Handwriting sits on the lines, so the lines decide its size. A long quote
  // is cut after a whole sentence, at the size that fills the page best.
  const hand = (size: number) => `400 ${size}px ${font("reenie")}`;
  const tries = [96, 88, 80, 72, 64].map((row) => {
    ctx.font = hand(row);
    const rows = Math.floor(page.h / row) - 1;
    const lines = sentencesThatFit(ctx, post.text, page.w - margin - 60, rows - 2);
    return { row, rows, lines, full: lines.length / (rows - 2) };
  });
  const { row, rows, lines } =
    tries.find((t) => t.full >= 0.75) ?? tries.reduce((best, t) => (t.full > best.full ? t : best));

  ctx.save();
  ctx.translate(W / 2, page.y + page.h / 2);
  ctx.rotate((1.4 * Math.PI) / 180);
  ctx.translate(-W / 2, -(page.y + page.h / 2));
  for (const [i, sheet] of ["#d9d2c4", "#eae5da", "#ffffff"].entries()) {
    const off = (2 - i) * 9;
    ctx.fillStyle = sheet;
    ctx.fillRect(page.x + off, page.y + off, page.w, page.h);
  }
  ctx.strokeStyle = "#bcc9ec";
  ctx.lineWidth = 2;
  for (let i = 1; i <= rows; i++) {
    ctx.beginPath();
    ctx.moveTo(page.x, page.y + i * row);
    ctx.lineTo(page.x + page.w, page.y + i * row);
    ctx.stroke();
  }
  ctx.strokeStyle = "#e0564f";
  ctx.beginPath();
  ctx.moveTo(page.x + margin, page.y);
  ctx.lineTo(page.x + margin, page.y + page.h);
  ctx.stroke();

  ctx.fillStyle = "#2a3aa8";
  ctx.font = hand(row);
  lines.forEach((line, i) => ctx.fillText(line, page.x + margin + 26, page.y + (i + 2) * row - row * 0.18));
  ctx.restore();

  ctx.fillStyle = ink;
  ctx.font = `700 40px ${font("commissioner")}`;
  ctx.fillText(post.name, SIDE, page.y + page.h + 86);
  contactLine(ctx, contact, ink);
}

/** The tall picture as a JPG file, ready to share. */
export async function drawPost(post: Post, headline: string, contact: Contact): Promise<File> {
  await Promise.all([
    document.fonts.load(`800 90px ${font("ojuju")}`, headline),
    document.fonts.load(`500 40px ${font("commissioner")}`, post.text),
    document.fonts.load(`800 40px ${font("commissioner")}`),
    document.fonts.load(`88px ${font("reenie")}`, post.text),
  ]);
  const canvas = document.createElement("canvas");
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext("2d")!;
  if (post.kind === "quote") await quote(ctx, post, contact);
  else await poster(ctx, post, headline, contact);
  const blob = await new Promise<Blob | null>((done) => canvas.toBlob(done, "image/jpeg", 0.9));
  if (!blob) throw new Error("The picture could not be made.");
  return new File([blob], `nobs-agent-${post.id}.jpg`, { type: "image/jpeg" });
}
