-- The old hosting account is blocked, so its addresses show "suspended".
-- Only the old addresses are touched: a link already changed in the admin stays.

-- The wedding site has a new address.
UPDATE "Project" SET "liveUrl" = 'https://ebby-tobi-wedding-peach.vercel.app', "updatedAt" = CURRENT_TIMESTAMP
WHERE "liveUrl" IN ('https://ebby-tobi-wedding.vercel.app', 'https://ebby-tobi-wedding.vercel.app/');

-- AFIT Market is not online anywhere yet (it was https://afit-market.vercel.app),
-- so its button is taken off until it is.
UPDATE "Project" SET "liveUrl" = NULL, "updatedAt" = CURRENT_TIMESTAMP
WHERE "liveUrl" IN ('https://afit-market.vercel.app', 'https://afit-market.vercel.app/');
