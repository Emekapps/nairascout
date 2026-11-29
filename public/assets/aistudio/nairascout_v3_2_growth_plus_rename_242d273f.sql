-- ============================================================================
-- NAIRASCOUT v3.2: RENAME SUBSCRIPTION PLAN DISPLAY TITLE "Sprawl" -> "Growth Plus"
-- Preserves internal enum/code 'SPRAWL' for full backward compatibility while
-- updating all database display names, descriptions, policies, and help articles.
-- ============================================================================

DO $$
BEGIN
  -- 1. Update subscription_plans table if present
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'subscription_plans'
  ) THEN
    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'subscription_plans' AND column_name = 'name'
    ) THEN
      UPDATE public.subscription_plans
      SET name = 'Growth Plus'
      WHERE name = 'Sprawl';
    END IF;

    IF EXISTS (
      SELECT 1 FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = 'subscription_plans' AND column_name = 'display_name'
    ) THEN
      UPDATE public.subscription_plans
      SET display_name = 'Growth Plus'
      WHERE display_name = 'Sprawl';
    END IF;
  END IF;

  -- 2. Update platform_config description for 5-seat team cap
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'platform_config'
  ) THEN
    UPDATE public.platform_config
    SET description = REPLACE(description, 'Sprawl', 'Growth Plus'),
        updated_at = NOW()
    WHERE description ILIKE '%Sprawl%';
  END IF;

  -- 3. Update published platform_policies markdown & summaries
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'platform_policies'
  ) THEN
    UPDATE public.platform_policies
    SET summary = REPLACE(summary, 'Sprawl', 'Growth Plus'),
        content_markdown = REPLACE(content_markdown, 'Sprawl', 'Growth Plus'),
        updated_at = NOW()
    WHERE summary ILIKE '%Sprawl%' OR content_markdown ILIKE '%Sprawl%';
  END IF;

  -- 4. Update published help_articles titles, summaries, and body text
  IF EXISTS (
    SELECT 1 FROM information_schema.tables
    WHERE table_schema = 'public' AND table_name = 'help_articles'
  ) THEN
    UPDATE public.help_articles
    SET title = REPLACE(title, 'Sprawl', 'Growth Plus'),
        summary = REPLACE(summary, 'Sprawl', 'Growth Plus'),
        body_markdown = REPLACE(body_markdown, 'Sprawl', 'Growth Plus'),
        updated_at = NOW()
    WHERE title ILIKE '%Sprawl%'
       OR summary ILIKE '%Sprawl%'
       OR body_markdown ILIKE '%Sprawl%';
  END IF;
END $$;