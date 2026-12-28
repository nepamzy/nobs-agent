-- The flyers on /admin/share can be changed: their words, and a picture of
-- the admin's own. Only what was changed is kept here.
CREATE TABLE "SharePost" (
    "id" TEXT NOT NULL,
    "headline" TEXT,
    "text" TEXT,
    "picture" TEXT,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SharePost_pkey" PRIMARY KEY ("id")
);
