# CAF OVERSEAS Job Portal — Review Build

এটি CAF OVERSEAS-এর আন্তর্জাতিক চাকরি ও আবেদন ব্যবস্থাপনা পোর্টালের Next.js + Supabase সোর্স প্রকল্প। ডোমেইন বা পেইড হোস্টিং ছাড়াই লোকাল কম্পিউটারে চালিয়ে Preview করা যাবে। এটি এখনো লাইভ/প্রোডাকশন-ডিপ্লয়ড নয়।

## অন্তর্ভুক্ত ফিচার
- বাংলা responsive public website, published vacancy listing, search ও job details
- Applicant email/password registration, login, email-confirmation callback, forgot/reset password ও logout
- Applicant dashboard: Application ID, status history, interview information, notifications ও নিজের CV-এর short-lived signed link
- Job application এবং private CV upload
- Admin/Staff: employer entry, reference-based employer verification, job creation/publish/pause/close/archive, application status, interview scheduling, protected CSV export
- Supabase RLS, private candidate-document bucket, audit event এবং privacy/terms pages

## লোকাল Preview — ডোমেইন/হোস্টিং লাগবে না
**Windows:** `RUN-LOCAL-WINDOWS.bat` চালান। প্রথমবার Node.js 20+ এবং ইন্টারনেট দিয়ে npm dependency install দরকার হবে।

**macOS/Linux:** `./RUN-LOCAL-MAC-LINUX.sh` চালান।

অ্যাপের পূর্ণ Login/Apply/Save ফিচার চালাতে আলাদা Job Portal Supabase project-এর URL ও anon/publishable key `.env.local`-এ দিতে হবে। `.env.example`-এ নমুনা আছে। Supabase ছাড়া `index.html` UI preview দেখা যায়, কিন্তু সেটি ডেমো; কোনো আবেদন সার্ভারে সংরক্ষণ করে না।

## Database setup — শুধু নতুন আলাদা Job Portal project
নিচের migration-গুলো ক্রমানুসারে চালাতে হবে:
1. `001_job_portal_schema.sql`
2. `002-security-and-notifications.sql`
3. `003-column-access-hardening.sql`
4. `004-employer-publication-guard.sql`
5. `005-privacy-integrity-hardening.sql`
6. `006-transactional-interview-and-admin-guard.sql`
7. `007-job-read-permissions.sql`

**কখনোই CAF Overseas-এর পুরোনো Accounting Supabase project-এ এই SQL চালাবেন না।** প্রথম admin account তৈরি হওয়ার পর schema নির্দেশনা অনুযায়ী verified admin email-কে admin role দিতে হবে। `SUPABASE_SERVICE_ROLE_KEY` browser বা `NEXT_PUBLIC_` variable-এ রাখা নিষিদ্ধ।

## Validation
- `npm run preflight` — প্রয়োজনীয় source/config এবং ০০১–০০৭ migration ফাইল ও গুরুত্বপূর্ণ নিরাপত্তা কনফিগারেশন পরীক্ষা করে।
- `npm run check` — preflight এবং TypeScript check চালায়।
- `npm run build` — Next.js production build।
- GitHub Actions workflow push/PR-এ check ও build চালায়।

এই execution environment-এ `npm install` registry timeout হয়েছে, তাই Next.js production build ও বাস্তব Supabase RLS test এখনো সম্পন্ন হয়নি। Preflight check সফল।

## গুরুত্বপূর্ণ সীমাবদ্ধতা ও প্রকাশের আগে
- Supabase project এখনো সংযুক্ত নয়; বাস্তব account, file upload, RLS, email confirmation ও status flow পরীক্ষা বাকি।
- SMTP provider configuration না থাকায় transactional email delivery সক্রিয় নয়। In-app notifications schema/app-এ আছে।
- Domain/hosting কেনা বা deployment করা হয়নি; এখনই কেনার দরকার নেই।
- বাস্তব চাকরি প্রকাশের আগে employer, demand letter, salary, visa/permit এবং বাংলাদেশের প্রযোজ্য recruitment permissions যাচাই করতে হবে। Demo/sample vacancy-কে বাস্তব চাকরি হিসেবে প্রকাশ করা যাবে না।
- CV/passport/identity documents ব্যক্তিগত তথ্য; অনুমোদিত কর্মী ছাড়া access নয় এবং retention/deletion policy নির্ধারণ করতে হবে।

## প্রধান ফাইল
- `src/app/page.tsx` — landing page
- `src/app/jobs` — job listing/detail/application
- `src/app/(auth)` — auth flows
- `src/app/dashboard` — applicant dashboard
- `src/app/admin` — admin/staff operations
- `src/app/api/admin/export-applications` — protected CSV export
- `SECURITY-AND-OPERATIONS-CHECKLIST-BN.md` — operational checklist

### সর্বশেষ Database Migration
`001` থেকে `007` পর্যন্ত SQL ফাইলগুলো ক্রমানুসারে শুধু নতুন Job Portal Supabase Project-এ চালাতে হবে। বিদ্যমান CAF Accounting/Management Project-এ চালাবেন না।


## Employer Portal (Migration 008)
Admin-controlled Employer Portal source is included at `/employer`. To enable it, run `008-employer-portal-access.sql` in the dedicated Job Portal Supabase project after migrations 001–007. The employer contact must first register and verify their email. An Admin then assigns that email to a verified employer organisation from the Admin page. Employers can view only their organisation's jobs and application summaries; publishing, applicant status changes and private CV access remain Admin/staff controlled.

## Build verification status
The source has passed the project preflight and TypeScript/TSX syntax transpilation checks. A full `npm run build` has not passed in the current build environment because the Next.js dependency is not installed and the npm registry is currently unreachable. Do not treat syntax checks as a production build.
