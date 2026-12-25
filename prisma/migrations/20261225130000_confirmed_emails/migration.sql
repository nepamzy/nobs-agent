-- Bookings we make for someone are found by their email. From now on an account
-- only sees those once its owner has opened a link we sent to that email.
-- Everyone who already has an account keeps what they see today.
ALTER TABLE "User" ADD COLUMN "emailConfirmedAt" TIMESTAMP(3);
UPDATE "User" SET "emailConfirmedAt" = CURRENT_TIMESTAMP;

-- "A deposit is required" notices for projects that have been paid for since.
UPDATE "Notification" AS n SET "readAt" = CURRENT_TIMESTAMP
FROM "Booking" AS b
WHERE n."readAt" IS NULL
  AND n."link" = '/pay/' || b."id"
  AND (b."amountPaid" > 0 OR b."internationalAmountPaid" > 0);
