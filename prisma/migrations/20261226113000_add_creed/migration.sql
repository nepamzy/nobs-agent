-- Puts CREED on the portfolio. It can be edited or hidden in the admin like any
-- other project. It has no website address yet, so it has no button to one.
INSERT INTO "Project" ("id", "title", "slug", "summary", "problem", "solution", "results", "industry", "technologies", "coverImage", "gallery", "updatedAt")
VALUES (
  'cm-project-creed',
  'Creed: Kaduna Marketplace',
  'creed-kaduna-marketplace',
  'A marketplace for Kaduna. Shops sell, riders deliver, and the customer signs when the order arrives.',
  'One order can mean several shops, a rider, a payment and proof that it arrived.',
  'One app for customers, shops, riders and the team that runs it. A customer fills a cart from several shops, sees the whole price, pays with Paystack or at the door, follows the rider on a map and signs for the order.',
  '',
  'Marketplace',
  ARRAY['Next.js', 'Supabase', 'Paystack'],
  '/work/creed.jpg',
  ARRAY[]::text[],
  CURRENT_TIMESTAMP
)
ON CONFLICT ("slug") DO NOTHING;
