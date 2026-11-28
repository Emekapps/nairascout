-- NS-UI-320, NS-UI-321: Idempotently update existing policy & help copy from Sprawl to Growth Plus
-- Preserves internal enum 'SPRAWL' in public.subscription_plan for foreign-key compatibility.

UPDATE public.help_articles
SET
  summary = REPLACE(summary, 'Sprawl', 'Growth Plus'),
  body_markdown = REPLACE(body_markdown, 'Sprawl', 'Growth Plus'),
  updated_at = NOW()
WHERE summary LIKE '%Sprawl%' OR body_markdown LIKE '%Sprawl%';

UPDATE public.platform_policies
SET
  summary = REPLACE(summary, 'Sprawl', 'Growth Plus'),
  content_markdown = REPLACE(content_markdown, 'Sprawl', 'Growth Plus'),
  updated_at = NOW()
WHERE summary LIKE '%Sprawl%' OR content_markdown LIKE '%Sprawl%';
