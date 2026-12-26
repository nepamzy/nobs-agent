-- CREED was also added in the admin, so the portfolio listed it twice.
-- The copy added by migration is hidden (not deleted) while the other one shows.
UPDATE "Project" SET "hidden" = true, "updatedAt" = CURRENT_TIMESTAMP
WHERE "id" = 'cm-project-creed'
  AND EXISTS (
    SELECT 1 FROM "Project" WHERE "slug" = 'creed-a-marketplace-for-kaduna-s-shops' AND "hidden" = false
  );
