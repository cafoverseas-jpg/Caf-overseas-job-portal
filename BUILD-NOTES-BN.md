# CAF OVERSEAS — Build Notes

## এই build-এ যুক্ত source
- Next.js App Router project scaffold, Supabase browser/server clients, auth cookie middleware.
- বাংলা landing page, published jobs listing, job detail, registration, login, applicant dashboard.
- Application submit flow with generated Application ID, consent checkbox and multiple private CV/document uploads (10 MB each).
- Staff/admin protected dashboard, job creation (draft/publish), application status updates.
- Application detail, signed private document links, interview scheduling.
- Job publish database guard requires a verified employer and verification reference; verified employers cannot be downgraded while their jobs remain published.
- Status change database trigger creates in-app notification and audit event.
- Privacy and terms draft pages, security headers, robots rules and dynamic sitemap.

## গুরুত্বপূর্ণ অসমাপ্ত সংযোগ
- Supabase project URL/key, schema migration execution and real auth/storage/RLS tests.
- SMTP/email templates, WhatsApp integration, employer panel, exports/analytics, complete English locale.
- Hosting/domain, production environment variables, monitoring, backup and legal review.

## Local development
1. Node.js 20+ install.
2. `npm install`
3. Copy `.env.example` to `.env.local`, fill only the NEW portal Supabase project's URL and anon/publishable key.
4. Run `npm run dev`.
5. Never run `001_job_portal_schema.sql` in the existing accounting database.

This source has not been successfully built or tested against a live Supabase project in this environment. Treat as development source, not a launched production service.
