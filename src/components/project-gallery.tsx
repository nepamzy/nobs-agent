"use client";

import { useState } from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { Modal } from "@/components/modal";
import { useLanguage } from "@/lib/i18n/language-context";

/** More pictures of a project, each shown whole. Tap one to see it full size. */
export function ProjectGallery({ images, title }: { images: string[]; title: string }) {
  const { tx } = useLanguage();
  const [open, setOpen] = useState<number | null>(null);
  const step = (by: number) => setOpen((i) => (i === null ? null : (i + by + images.length) % images.length));
  const button = "flex h-12 w-12 items-center justify-center rounded-full bg-white text-brand shadow-lg";

  return (
    <section className="mt-16">
      <h2 className="text-2xl font-bold">{tx("More pictures")}</h2>
      <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {images.map((url, i) => (
          <li key={url}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={tx("Open picture {n} of {name}", { n: i + 1, name: title })}
              className="frame relative block aspect-video w-full"
            >
              <Image src={url} alt="" fill sizes="(max-width: 640px) 100vw, 26rem" className="object-contain" />
            </button>
          </li>
        ))}
      </ul>

      <Modal open={open !== null} onClose={() => setOpen(null)} label={title} className="modal-full bg-brand-deep!">
        <div
          className="flex h-full items-center justify-center p-4"
          onKeyDown={(e) => {
            if (e.key === "ArrowRight") step(1);
            if (e.key === "ArrowLeft") step(-1);
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element -- shown at its own shape, limited only by the screen */}
          <img src={images[open ?? 0]} alt={`${title} ${(open ?? 0) + 1}`} className="max-h-full max-w-full rounded-lg" />
          <button type="button" onClick={() => setOpen(null)} aria-label={tx("Close")} className={`${button} absolute end-4 top-4`}>
            <X size={24} />
          </button>
          {images.length > 1 && (
            <div dir="ltr" className="absolute bottom-5 left-1/2 flex -translate-x-1/2 gap-3">
              <button type="button" onClick={() => step(-1)} aria-label={tx("Previous picture")} className={button}>
                <ChevronLeft size={26} />
              </button>
              <button type="button" onClick={() => step(1)} aria-label={tx("Next picture")} className={button}>
                <ChevronRight size={26} />
              </button>
            </div>
          )}
        </div>
      </Modal>
    </section>
  );
}
