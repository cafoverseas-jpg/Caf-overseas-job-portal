# CAF OVERSEAS Job Portal — Source Build Notes

## Source-এ তৈরি ফিচার
- Next.js App Router ভিত্তিক responsive বাংলা homepage, job listing ও job detail
- Applicant registration, login, email confirmation callback এবং logout
- Job application, consent checkbox, server-generated Application ID
- একাধিক CV/প্রাসঙ্গিক ডকুমেন্ট private upload (প্রতি ফাইল সর্বোচ্চ ১০ MB)
- Applicant dashboard: application status, interview এবং in-app notification
- Admin/staff protected dashboard
- Employer record, verification reference এবং employer approval workflow
- Database guard: verified employer ও verification reference ছাড়া job publish হবে না
- Job draft create, publish, pause, close ও archive
- Application status review/update, status history ও in-app notification trigger
- Admin interview scheduling এবং applicant dashboard-এ interview details
- Admin-only short-lived signed document links
- Admin CSV application export
- Privacy Policy এবং Terms draft
- Supabase schema, RLS, private storage policies এবং post-migration read-only checks
- First admin bootstrap template (verified account-এর জন্য)

## এই পরিবেশে সম্পন্ন source-level checks
- TypeScript/TSX syntax transpile check: ২৭টি ফাইল, ০টি syntax error
- `package.json` এবং `tsconfig.json` JSON parsing: সফল
- Source structure ও SQL security invariant check: সফল (২১টি required file)
- Relative/alias import path check: ২২টি import, unresolved ০

## বাস্তব পরীক্ষা/চালু করা এখনো বাকি
- npm dependencies install এবং `next build`/পূর্ণ type-check: registry DNS/network unavailable
- SQL migration চালানো: কোনো নতুন Supabase project সংযুক্ত নেই
- Auth, RLS, storage এবং role isolation: live staging project-এ পরীক্ষা হয়নি
- SMTP/WhatsApp, employer self-service portal এবং সম্পূর্ণ English language switch
- Domain, hosting, DNS, HTTPS, backup, monitoring এবং production deployment
- Privacy/Terms legal review এবং recruitment compliance review

এই ফাইলের source-level check-গুলো live service বা production security certification বোঝায় না। Job Portal-এর SQL কেবল নতুন আলাদা Supabase project-এ ব্যবহার করতে হবে; পুরোনো accounting database-এ নয়।


## সর্বশেষ যাচাই (২৮ ডিসেম্বর ২০২৬)
- সোর্স ZIP থেকে ২১টি app source file পুনরুদ্ধার করা হয়েছে।
- ২০টি TypeScript/TSX ফাইলে syntax transpilation check চালানো হয়েছে; parser diagnostic পাওয়া যায়নি।
- Migration 006 ও 007 যোগ করা হয়েছে।
- `node scripts/preflight.mjs` সফল।
- `npm install` network/time limit-এ শেষ হয়নি; তাই production build/typecheck এখনও সম্পন্ন নয়।
- Supabase project credentials/connection নেই; বাস্তব database/auth/storage test এখনও করা যায়নি।

## এই সেশনের শেষ যাচাই
- `node scripts/preflight.mjs`: সফল — ২২টি প্রয়োজনীয় ফাইল ও core configuration check।
- TypeScript transpilation parser: ২০টি TS/TSX ফাইল, ০টি syntax diagnostic।
- `index.html` HTML parser: সফল।
- SQL migrations 001–006: dollar-quote pair ও transaction block-এর প্রাথমিক structural check সফল। এটি PostgreSQL execution test-এর বিকল্প নয়।
- `tsc --noEmit`: নির্ভরশীল package/type অনুপস্থিতির কারণে ব্যর্থ; Next/React/Supabase modules ইনস্টল নেই।
- `npm install`: registry/network timeout; কোনো পূর্ণ Next.js build তৈরি হয়নি।

## ২৮ ডিসেম্বর ২০২৬ — সর্বশেষ source-level কাজ
- Job search filter input sanitize এবং length limit যোগ।
- Job create action-এ text length, deadline এবং currency validation যোগ।
- Preflight: ২৩টি required file সফল।
- TypeScript transpile/parser check: ২০টি TS/TSX file, ০ syntax diagnostic।
- `npm install --no-audit --no-fund` ১২০ সেকেন্ডে timeout; node_modules তৈরি হয়নি।
- পূর্ণ `tsc --noEmit` এবং `next build` এখনো সম্ভব হয়নি।
- Supabase credentials/project অনুপস্থিত; SQL migrations বাস্তবে execute হয়নি।
- Employer self-service panel, SMTP/email delivery, WhatsApp provider, hosting ও live deployment এখনও বাস্তবায়িত/সংযুক্ত নয়।


## 2026-12-29 — Employer Portal phase
- Added Migration 008 for Admin-controlled employer membership and employer-scoped read access.
- Added `/employer` portal for verified employer accounts to view their organisation, jobs and application summaries.
- Added Admin RPC/action to assign an existing email-verified account to an employer organisation; employers cannot publish jobs, change applicant status, or access private CV storage.
- Migration 008 has NOT been run in Supabase yet. Full Next.js production build remains blocked because npm registry DNS/network access is unavailable in this environment.

## ২০২৬-১২-২৯ — সর্বশেষ পুনঃযাচাই
- TypeScript/TSX syntax transpile: ২১টি ফাইল, ০ syntax error (global TypeScript 5.8.3 ব্যবহার করে; এটি পূর্ণ typecheck নয়)।
- `node scripts/preflight.mjs`: PASS — ২৫টি required file ও core configuration check।
- Combined Supabase setup SQL-এ migration 001–008-এর প্রতিটি পৃথক SQL ফাইলের সম্পূর্ণ কনটেন্ট অন্তর্ভুক্ত আছে—content check PASS।
- npm registry `registry.npmjs.org`-এ DNS `EAI_AGAIN`; dependencies ইনস্টল করা যায়নি। তাই `npm run lint`/পূর্ণ typecheck এবং `next build` এখনো চালানো যায়নি।
- Supabase-এ ০০১–০০৭ চালানো ও ৯টি মূল টেবিল দেখা গেছে; Migration 008 live project-এ এখনো প্রয়োগ করা হয়নি।
- কোনো production deployment বা end-to-end security certification দাবি করা হচ্ছে না।

## ২৯ ডিসেম্বর ২০২৬ — পুনঃযাচাই
- Preflight: সফল (২৫টি আবশ্যক ফাইল)।
- Migration 008 এবং combined setup SQL-এ অন্তর্ভুক্তি: যাচাই করা হয়েছে।
- npm install পুনরায় চেষ্টা: `EAI_AGAIN registry.npmjs.org`; registry DNS/network অনুপলব্ধ।
- `tsc --noEmit`: dependency/type declarations অনুপস্থিত থাকায় ব্যর্থ; এটিকে source-code typecheck সফল বলা যাবে না।
- পূর্ণ Next.js production build ও Supabase end-to-end security tests এখনো বাকি। বিস্তারিত `FINAL-VERIFICATION-BN.md`-এ।

## ২০২৬-১২-৩১ — অতিরিক্ত সোর্স/CI সংশোধন
- `npm run check` script যোগ: CI-তে TypeScript পূর্ণ type-check command এখন সংজ্ঞায়িত।
- GitHub Actions থেকে npm cache config বাদ: package-lock না থাকায় setup-node cache precondition এড়ানো হয়েছে।
- Preflight: ২৫টি required file PASS।
- TypeScript/TSX syntax parse: ২১টি ফাইল, ০ diagnostic; relative import check: unresolved ০।
- `node_modules` এই runtime-এ নেই; npm registry DNS/network `EAI_AGAIN` হওয়ায় dependency install, full typecheck এবং production build এখনো unverified।
