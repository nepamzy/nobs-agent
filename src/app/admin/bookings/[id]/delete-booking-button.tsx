"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { deleteBooking } from "../actions";

export function DeleteBookingButton({ bookingId, name }: { bookingId: string; name: string }) {
  const router = useRouter();
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  async function remove() {
    if (!confirm(`Delete ${name}'s booking, with its payments and files? You cannot undo this.`)) return;
    setState("busy");
    const data = new FormData();
    data.set("id", bookingId);
    try {
      await deleteBooking(data);
      router.push("/admin/bookings");
    } catch {
      setState("failed");
    }
  }

  return (
    <>
      <button type="button" onClick={remove} disabled={state === "busy"} className="btn btn-line btn-sm text-bad">
        {state === "busy" ? "Deleting" : "Delete the booking"}
      </button>
      {state === "failed" && (
        <p role="alert" className="w-full font-semibold text-bad">
          It was not deleted. Only an admin can delete a booking.
        </p>
      )}
    </>
  );
}
