# CAF OVERSEAS Job Portal — Production Readiness

সর্বশেষ যাচাইকৃত অবস্থা: ২৯ ডিসেম্বর ২০২৬

## সোর্সে প্রস্তুত
- বাংলা-ভিত্তিক responsive public website, job search ও job details
- Supabase Auth registration/login, callback, logout, password reset flow
- Applicant application flow, unique application number, private document upload
- Applicant dashboard: application status, interview ও notification display
- Admin/staff dashboard: employer create/verification, job create/status, application review/status, interview scheduling, CSV export
- Employer Portal source ও Admin-এর মাধ্যমে verified account assign workflow; Employer-এর আবেদন তালিকার জন্য সীমিত database view তৈরি—applicant_id, নাম, ফোন, ইমেইল, অভিজ্ঞতা বা CV path প্রকাশ করে না
- SQL migrations 001–008: core schema, RLS, private storage, status/audit history, publication guards, employer membership/read-only access

## Live Supabase-এ ইতিমধ্যে নিশ্চিত
- Dedicated project: `caf-overseas-job-portal`
- User supplied project URL and publishable key are configured in local `.env.local` (key intentionally not reproduced here).
- User ran the combined SQL setup for migrations 001–007.
- Supabase public schema showed these nine tables: `profiles`, `employers`, `jobs`, `applications`, `application_status_history`, `interviews`, `notifications`, `private_documents`, `audit_events`.
- Migration 008 has NOT been run in Supabase. Migration 008 source was hardened to use a narrow employer_application_summaries view rather than granting employers row access to the applications table. Employer Portal will report that its database migration is pending until this is applied. The combined setup SQL now includes 008 for a fresh installation; do not rerun it on the existing live project.

## Build/test status
- `node scripts/preflight.mjs`: PASS — 25 required files and core configuration checks.
- `npm install --no-audit --no-fund`: timed out because package registry access did not complete; no `node_modules` or lockfile is present.
- `npm run lint`, `npm run build`, live Auth/Storage/RLS end-to-end tests: NOT VERIFIED.
- No production deployment, domain, SMTP/email delivery, or WhatsApp integration has been completed.

## Remaining before production
1. Apply `008-employer-portal-access.sql` in the dedicated Job Portal Supabase project (do not run it in CAF accounting project).
2. Install dependencies in a network-enabled environment; run `npm run lint` and `npm run build`, then fix any reported issues.
3. Test applicant, staff, admin, employer and logged-out access separately, including private CV isolation and employer read-only boundaries.
4. Configure SMTP for confirmation/reset and transactional notifications; configure WhatsApp only through an approved provider and consent-based workflow.
5. Complete legal review of Privacy/Terms, consent, retention/deletion, recruitment claims and relevant Bangladesh overseas-employment compliance.
6. Configure hosting, domain, TLS, backups, monitoring and restore procedure only after staging tests pass.

## Employer account workflow
1. Applicant registers and verifies their email.
2. Admin creates and verifies the employer record.
3. Admin assigns the verified user's email to that employer from the Admin dashboard.
4. The user signs in and opens `/employer`; access is read-only and limited to their employer's jobs and application summaries. CV files, applicant status changes and job publication remain staff/Admin controlled.

## Secret safety
- Never put Supabase `service_role` key in browser code, `NEXT_PUBLIC_*`, source control or chat.
- The publishable key is intended for client use with RLS; keep database password and secret keys private.

## Honest release decision
This is a source-prepared, Supabase-connected staging project, **not yet production-ready or deployed**. A successful preflight is not a substitute for TypeScript typecheck, Next.js production build, or live security tests. Do not advertise or accept real recruitment applications until those checks and the legal/operational review are complete.
