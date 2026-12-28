-- A project NOBS AGENT owns itself, not one built for a client, shows the
-- "Owned by NOBS AGENT" tag on its card. It is a tick in the admin.
ALTER TABLE "Project" ADD COLUMN "ownedByNobs" BOOLEAN NOT NULL DEFAULT false;

-- Creed and NOBS AI are NOBS AGENT's own.
UPDATE "Project" SET "ownedByNobs" = true, "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" IN ('creed-a-marketplace-for-kaduna-s-shops', 'nobs-ai-intelligent-video-production-platform');

-- The NDEDF website is online now. Only set when it has no address yet, so a
-- link already typed in the admin stays.
UPDATE "Project" SET "liveUrl" = 'https://ndedf-site.vercel.app', "updatedAt" = CURRENT_TIMESTAMP
WHERE "slug" = 'ndedf-website' AND ("liveUrl" IS NULL OR "liveUrl" = '');
