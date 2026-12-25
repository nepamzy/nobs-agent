-- Contact messages can now be sent without an account, so each one records
-- the account it was sent from, if there was one. Until now every message
-- came from a signed-in client and was matched to them by email, so the
-- existing ones are linked the same way here.
ALTER TABLE "ContactMessage" ADD COLUMN "userId" TEXT;
UPDATE "ContactMessage" AS m SET "userId" = u."id" FROM "User" AS u WHERE u."email" = m."email";
CREATE INDEX "ContactMessage_userId_idx" ON "ContactMessage"("userId");
ALTER TABLE "ContactMessage" ADD CONSTRAINT "ContactMessage_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- People who left a WhatsApp number in the planner or on the homepage.
CREATE TYPE "LeadStatus" AS ENUM ('NEW', 'CONTACTED', 'WON', 'CLOSED');

CREATE TABLE "Lead" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT NOT NULL,
    "business" TEXT,
    "needs" TEXT[],
    "timing" TEXT,
    "message" TEXT,
    "service" TEXT,
    "page" TEXT,
    "via" TEXT,
    "status" "LeadStatus" NOT NULL DEFAULT 'NEW',
    "note" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lead_pkey" PRIMARY KEY ("id")
);

CREATE INDEX "Lead_status_createdAt_idx" ON "Lead"("status", "createdAt");
