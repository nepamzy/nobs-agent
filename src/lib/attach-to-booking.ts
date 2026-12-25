import { uploadBookingFile } from "@/app/dashboard/projects/booking-actions";
import { uploadFile } from "@/lib/upload-file";

/** Sends a file to storage and attaches it to a booking that already exists. */
export async function attachToBooking(bookingId: string, file: File): Promise<void> {
  const details = new FormData();
  details.set("bookingId", bookingId);
  details.set("url", await uploadFile(file, "/api/cloudinary/sign-client-upload"));
  details.set("fileName", file.name);
  await uploadBookingFile(details);
}
