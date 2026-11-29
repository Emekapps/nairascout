-- NS-FND-001, NS-UI-342: Tagline ("Share the opportunity") & Subtext Database Migration
BEGIN;

UPDATE public.platform_policies
SET
  content_markdown = REPLACE(
    REPLACE(
      REPLACE(
        REPLACE(
          content_markdown,
          'Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That''s how you earn a share of the commission on every sale.',
          'You earn a share of the commission on every product sale we can trace from the buyer to you through a straight-line chain of 13 referrals.'
        ),
        'Share more, earn more.',
        'Share the opportunity'
      ),
      'Share more, earn more',
      'Share the opportunity'
    ),
    'Accounts → Support',
    'Support in the footer'
  ),
  updated_at = NOW()
WHERE content_markdown LIKE '%Share more, earn more%'
   OR content_markdown LIKE '%Every product post you share to your contacts%'
   OR content_markdown LIKE '%Accounts → Support%';

UPDATE public.help_articles
SET
  title = REPLACE(REPLACE(title, 'Share More, Earn More', 'Share the Opportunity'), 'Share more, earn more', 'Share the opportunity'),
  body_markdown = REPLACE(
    REPLACE(
      REPLACE(
        REPLACE(
          body_markdown,
          'Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That''s how you earn a share of the commission on every sale.',
          'You earn a share of the commission on every product sale we can trace from the buyer to you through a straight-line chain of 13 referrals.'
        ),
        'Share more, earn more.',
        'Share the opportunity'
      ),
      'Share more, earn more',
      'Share the opportunity'
    ),
    'Accounts → Support',
    'Support in the footer'
  ),
  updated_at = NOW()
WHERE title LIKE '%Share More, Earn More%'
   OR title LIKE '%Share more, earn more%'
   OR body_markdown LIKE '%Share more, earn more%'
   OR body_markdown LIKE '%Every product post you share to your contacts%'
   OR body_markdown LIKE '%Accounts → Support%';

COMMIT;
