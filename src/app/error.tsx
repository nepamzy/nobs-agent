"use client";

import { Trouble } from "@/components/trouble";

export default function PageError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return <Trouble error={error} retry={retry} />;
}
