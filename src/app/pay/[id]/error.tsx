"use client";

import { Trouble } from "@/components/trouble";

export default function PayError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <Trouble
      error={error}
      retry={retry}
      title="We can’t show your payment page right now"
      text="If you have just paid, don’t pay again: your payment is with us. Try again in a moment and it will show here."
    />
  );
}
