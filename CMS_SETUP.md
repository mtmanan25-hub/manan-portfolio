# CMS and final feature pass notes

## Required database migration

Apply `supabase/migrations/202611180001_add_site_content.sql` to the same Supabase project used by the application. It adds a nullable-safe JSONB content document to `public.site_settings` without replacing existing settings.

The existing `site_settings` row must already exist. The Admin > Content editor updates that row and reports a useful error if it does not.

## Admin content

Open `/admin/content` after signing in with the configured admin account. The editor groups copy into Home, About, Global, and Special pages. Values are stored in `site_settings.content` using nested keys. Empty values intentionally fall back to the existing in-code copy.

The Home and About public pages read and apply the CMS keys for their principal headings, hero text, selected descriptions, navigation labels, and footer. The 404 page reads its title, description, button and game copy. The maintenance page reads its title and description. Some long-form About body paragraphs and secondary labels remain in the existing page source and are not yet connected to every editor field; review before promising complete no-code editing.

## Site Builder

Home and About section visibility and order are saved in the existing `home_sections` and `about_sections` JSONB settings. The public page layouts now use flex ordering so the stored order affects display. The section keys are aligned between the About page and Site Builder.

## Routes and discoverability

- Added `/projects/[slug]` for published project details.
- Added a custom 404 page with a small keyboard/click Flappy-style game.
- Added `/sitemap.xml` including published project slugs.
- Added `/robots.txt` excluding admin, API, auth and protected routes.

## Environment and deployment

Copy `.env.example` to `.env.local` and supply the real Supabase URL/key, admin email, and any email provider keys required by the existing contact form. Never commit `.env.local` or production credentials. Set `NEXT_PUBLIC_SITE_URL` to the canonical production origin if it differs from the default.

Run `npm ci`, `npm run lint`, and `npm run build` locally after applying the migration. This archive was edited in an environment where dependency installation timed out, so a complete Next.js build could not be confirmed here. Do not deploy until those checks pass against your actual Supabase schema.
