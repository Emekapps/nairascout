-- ============================================================================
-- NAIRASCOUT v3.3 MIGRATION:
-- 1. Tagline ("Share more, earn more.") & Value Proposition Copy Update
-- 2. Action Button Terminology Update ("REFER" -> "Share") in Policies & KB
-- 3. Interest-Matched Scouts List Columns (interest_categories)
-- 4. State + LGA Location Filtering (nigerian_lgas & seller_lga columns)
-- 5. Listing Media Storage Video MIME Extension (for Camera/Gallery Capture)
-- ============================================================================

-- 1. Update platform_policies copy (Tagline, Accompanying Copy, "Share" button label, Guide route note)
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'platform_policies'
  ) THEN
    UPDATE public.platform_policies
    SET content_markdown = REPLACE(
          REPLACE(
            REPLACE(
              REPLACE(
                content_markdown,
                '**No earning limits.** Earn way more from people in your referral network who find buyers for products you recommend.',
                '**NairaScout… Share more, earn more.** Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That''s how you earn a share of the commission on every sale.'
              ),
              'No earning limits.',
              'Share more, earn more.'
            ),
            'Traceable REFER Events:',
            'Traceable Share Events:'
          ),
          'Trust & Guide',
          'Accounts'
        ),
        updated_at = NOW();
  END IF;

  -- 2. Update help_articles copy (Tagline, Accompanying Copy, "Share" button label)
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'help_articles'
  ) THEN
    UPDATE public.help_articles
    SET title = REPLACE(title, 'No Earning Limits', 'Share More, Earn More'),
        summary = REPLACE(summary, 'REFER', 'Share'),
        body_markdown = REPLACE(
          REPLACE(
            REPLACE(
              REPLACE(
                REPLACE(
                  body_markdown,
                  '**No earning limits.** Earn way more from people in your referral network who find buyers for products you recommend.',
                  '**NairaScout… Share more, earn more.** Every product post you share to your contacts is one more product you can earn from when somebody buys the product after seeing it from a contact of your contact. No need to be a vendor. No need to convince anybody to buy. Simply become one among a connected line of persons through whom the product reaches the buyer. That''s how you earn a share of the commission on every sale.'
                ),
                'No earning limits.',
                'Share more, earn more.'
              ),
              '**Referral Card** (`REFER`)',
              '**Referral Card** (**Share**)'
            ),
            'Always use **REFER**',
            'Always use **Share**'
          ),
          'Programme Rules',
          'Program Guide'
        ),
        updated_at = NOW();
  END IF;
END $$;

-- 3. Add product interest categories to Scouts List Invitations & Accepted Contacts (NS-UI-336)
ALTER TABLE public.scouts_list_invitations
  ADD COLUMN IF NOT EXISTS interest_categories JSONB NOT NULL DEFAULT '[]'::jsonb;

ALTER TABLE public.scouts_list_contacts
  ADD COLUMN IF NOT EXISTS interest_categories JSONB NOT NULL DEFAULT '[]'::jsonb;

CREATE INDEX IF NOT EXISTS idx_scouts_list_contacts_interests_gin
  ON public.scouts_list_contacts USING GIN (interest_categories);

-- 4. Add seller_lga to seller_profiles and product_listings for State + LGA filtering (NS-UI-341)
ALTER TABLE public.seller_profiles
  ADD COLUMN IF NOT EXISTS seller_lga TEXT;

ALTER TABLE public.product_listings
  ADD COLUMN IF NOT EXISTS seller_lga TEXT;

CREATE INDEX IF NOT EXISTS idx_product_listings_state_lga
  ON public.product_listings (seller_city, seller_lga)
  WHERE status = 'PUBLISHED';

-- 5. Create Nigerian LGAs lookup table linked to nigerian_states (NS-UI-341)
CREATE TABLE IF NOT EXISTS public.nigerian_lgas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  state_code TEXT NOT NULL REFERENCES public.nigerian_states(code) ON DELETE CASCADE,
  state_name TEXT NOT NULL,
  lga_name TEXT NOT NULL,
  CONSTRAINT nigerian_lgas_unique_per_state UNIQUE (state_code, lga_name)
);

CREATE INDEX IF NOT EXISTS idx_nigerian_lgas_state_code
  ON public.nigerian_lgas (state_code, lga_name);

ALTER TABLE public.nigerian_lgas ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "Public read nigerian lgas" ON public.nigerian_lgas;
CREATE POLICY "Public read nigerian lgas"
  ON public.nigerian_lgas FOR SELECT USING (true);

-- Seed major LGAs across key states (extend with complete 774-LGA dataset as desired)
INSERT INTO public.nigerian_lgas (state_code, state_name, lga_name) VALUES
  -- Rivers State
  ('RI', 'Rivers', 'Port Harcourt'),
  ('RI', 'Rivers', 'Obio/Akpor'),
  ('RI', 'Rivers', 'Eleme'),
  ('RI', 'Rivers', 'Ikwerre'),
  ('RI', 'Rivers', 'Oyigbo'),
  ('RI', 'Rivers', 'Bonny'),
  -- Lagos State
  ('LA', 'Lagos', 'Ikeja'),
  ('LA', 'Lagos', 'Eti-Osa'),
  ('LA', 'Lagos', 'Lagos Island'),
  ('LA', 'Lagos', 'Lagos Mainland'),
  ('LA', 'Lagos', 'Surulere'),
  ('LA', 'Lagos', 'Alimosho'),
  ('LA', 'Lagos', 'Kosofe'),
  ('LA', 'Lagos', 'Ikorodu'),
  ('LA', 'Lagos', 'Lekki / Ibeju-Lekki'),
  -- FCT - Abuja
  ('FC', 'FCT - Abuja', 'Abuja Municipal (AMAC)'),
  ('FC', 'FCT - Abuja', 'Bwari'),
  ('FC', 'FCT - Abuja', 'Gwagwalada'),
  ('FC', 'FCT - Abuja', 'Kuje'),
  -- Kano State
  ('KN', 'Kano', 'Kano Municipal'),
  ('KN', 'Kano', 'Nassarawa'),
  ('KN', 'Kano', 'Fagge'),
  ('KN', 'Kano', 'Tarauni'),
  -- Oyo State
  ('OY', 'Oyo', 'Ibadan North'),
  ('OY', 'Oyo', 'Ibadan South-West'),
  ('OY', 'Oyo', 'Egbeda'),
  ('OY', 'Oyo', 'Ogbomosho North'),
  -- Enugu State
  ('EN', 'Enugu', 'Enugu North'),
  ('EN', 'Enugu', 'Enugu South'),
  ('EN', 'Enugu', 'Enugu East'),
  ('EN', 'Enugu', 'Nsukka'),
  -- Imo State
  ('IM', 'Imo', 'Owerri Municipal'),
  ('IM', 'Imo', 'Owerri North'),
  ('IM', 'Imo', 'Owerri West'),
  ('IM', 'Imo', 'Orlu'),
  -- Ogun State
  ('OG', 'Ogun', 'Abeokuta South'),
  ('OG', 'Ogun', 'Abeokuta North'),
  ('OG', 'Ogun', 'Ado-Odo/Ota'),
  ('OG', 'Ogun', 'Sagamu'),
  -- Anambra State
  ('AN', 'Anambra', 'Awka South'),
  ('AN', 'Anambra', 'Onitsha North'),
  ('AN', 'Anambra', 'Nnewi North'),
  -- Delta State
  ('DE', 'Delta', 'Oshimili South (Asaba)'),
  ('DE', 'Delta', 'Warri South'),
  ('DE', 'Delta', 'Uvwie'),
  -- Edo State
  ('ED', 'Edo', 'Oredo (Benin City)'),
  ('ED', 'Edo', 'Egor'),
  ('ED', 'Edo', 'Ikpoba-Okha'),
  -- Kaduna State
  ('KD', 'Kaduna', 'Kaduna North'),
  ('KD', 'Kaduna', 'Kaduna South'),
  ('KD', 'Kaduna', 'Zaria'),
  -- Abia State
  ('AB', 'Abia', 'Aba North'),
  ('AB', 'Abia', 'Aba South'),
  ('AB', 'Abia', 'Umuahia North')
ON CONFLICT (state_code, lga_name) DO NOTHING;

-- 6. Extend listing-media storage bucket limits for camera-captured photos & short product videos (NS-UI-338)
UPDATE storage.buckets
SET file_size_limit = 26214400, -- 25 MB max for camera-recorded video clips
    allowed_mime_types = ARRAY[
      'image/jpeg',
      'image/png',
      'image/webp',
      'video/mp4',
      'video/webm',
      'video/quicktime'
    ]
WHERE id = 'listing-media';
