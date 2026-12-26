-- The order of the portfolio is now saved on each project, so it can be changed
-- in the admin. This writes down the order the portfolio shows today.
UPDATE "Project" AS p SET "order" = ranked.place
FROM (
  SELECT "id", ROW_NUMBER() OVER (
    ORDER BY
      CASE "slug"
        WHEN 'creed-a-marketplace-for-kaduna-s-shops' THEN 1
        WHEN 'lumine-distribution-management-system' THEN 2
        WHEN 'anchorline-project-partners' THEN 3
        WHEN 'terraclime-integrated-services' THEN 4
        WHEN 'ndedf-website' THEN 5
        WHEN 'afit-market-campus-marketplace' THEN 6
        -- added after the order was set: on top
        ELSE CASE WHEN "createdAt" > '2026-12-26 11:00:00' THEN 0 WHEN "featured" THEN 7 ELSE 8 END
      END,
      "createdAt" DESC
  ) AS place
  FROM "Project"
) AS ranked
WHERE p."id" = ranked."id";
