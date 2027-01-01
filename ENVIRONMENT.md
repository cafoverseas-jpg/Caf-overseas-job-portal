# Production configuration checklist

Do not commit real secrets. Configure these in the hosting provider's encrypted environment-variable settings.

- `NEXT_PUBLIC_SUPABASE_URL` — separate Job Portal Supabase project URL
- `NEXT_PUBLIC_SUPABASE_ANON_KEY` — public anon/publishable key (RLS must be enabled)
- `SUPABASE_SERVICE_ROLE_KEY` — server-only secret; never expose to browser
- `NEXT_PUBLIC_SITE_URL` — final HTTPS domain after domain registration
- `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD`, `MAIL_FROM` — transactional email provider

Domain is intentionally not selected or purchased. Check availability and trademark/business-name suitability before purchase. A suggested naming pattern is `caf...` under `.com`; availability must be checked at the registrar.

## Next.js app variables
Copy `.env.example` to `.env.local` for local development. The application uses only the Supabase publishable/anon key in browser/server session clients. `SUPABASE_SERVICE_ROLE_KEY` is intentionally not used by the starter UI and must never be exposed to a browser.
