"use client";

import { useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { X } from "lucide-react";
import { LoginForm } from "@/components/login-form";
import { Modal } from "@/components/modal";

// The logo goes home. Three quick taps open the team's sign-in instead.
export function LogoTripleTap({ brand }: { brand: string }) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const tapCount = useRef(0);
  const tapTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  function handleTap(e: React.MouseEvent) {
    // Opening the logo in a new tab still works as usual.
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    tapCount.current += 1;

    if (tapTimer.current) clearTimeout(tapTimer.current);

    if (tapCount.current >= 3) {
      tapCount.current = 0;
      setOpen(true);
      return;
    }

    // No third tap arrived in time, treat it as a normal click to home.
    tapTimer.current = setTimeout(() => {
      if (tapCount.current > 0) {
        router.push("/");
      }
      tapCount.current = 0;
    }, 400);
  }

  return (
    <>
      <Link
        href="/"
        onClick={handleTap}
        className="flex shrink-0 items-center gap-2 text-fg"
      >
        <Image src="/logo-mark.svg" alt="" width={40} height={40} priority className="h-9 w-9 lg:h-10 lg:w-10" />
        <span dir="ltr" className="whitespace-nowrap text-lg font-extrabold tracking-tight lg:text-xl">
          {brand}
        </span>
      </Link>

      <Modal open={open} onClose={() => setOpen(false)} label="Studio access" className="max-w-md">
        <div className="p-5 sm:p-6">
          <div className="mb-4 flex items-center justify-between">
            <p className="text-lg font-bold">Studio access</p>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Close"
              className="flex h-11 w-11 items-center justify-center rounded-full hover:bg-field-strong"
            >
              <X size={22} />
            </button>
          </div>
          <LoginForm callbackUrl="/admin" />
        </div>
      </Modal>
    </>
  );
}
