-- CREED was also added in the admin, so the portfolio listed it twice.
-- The copy added by migration is removed, only while the other one shows.
DELETE FROM "Project"
WHERE "id" = 'cm-project-creed'
  AND EXISTS (
    SELECT 1 FROM "Project" WHERE "slug" = 'creed-a-marketplace-for-kaduna-s-shops' AND "hidden" = false
  );
