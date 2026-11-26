-- Adds structured editable copy without changing existing site_settings data.
alter table public.site_settings
  add column if not exists content jsonb not null default '{}'::jsonb;

comment on column public.site_settings.content is
  'Editable public website copy managed from Admin > Content. Nested JSON keys are documented in app/admin/content/page.tsx.';
