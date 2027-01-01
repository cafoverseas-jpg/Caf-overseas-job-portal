# পরিবর্তনের নথি

## 2026-12-28 — নিরাপত্তা ও অ্যাকাউন্ট পুনরুদ্ধার
- Supabase Auth-এর password recovery ও reset পৃষ্ঠা যোগ করা হয়েছে।
- আবেদনকারীর CV metadata যেন অন্য কারও application-এর সঙ্গে যুক্ত করা না যায়, সে জন্য `005-privacy-integrity-hardening.sql` যোগ করা হয়েছে।
- আবেদন status পরিবর্তনের audit event তৈরির database trigger যোগ করা হয়েছে।
- Candidate document bucket private এবং নির্দিষ্ট MIME type/10 MB সীমা বজায় রাখার migration যোগ করা হয়েছে।
- SQL migration-এর সঠিক ক্রম README-তে নথিভুক্ত করা হয়েছে।

## গুরুত্বপূর্ণ অবস্থা
এই পরিবর্তনগুলো সোর্স ফাইলে প্রস্তুত। বাস্তব Supabase প্রকল্পে migration চালানো, RLS test এবং production build এখনো সম্পন্ন/যাচাই করা হয়নি।


## ২৮ ডিসেম্বর ২০২৬ — অতিরিক্ত নিরাপত্তা ও কার্যপ্রবাহ
- Auth callback-এর redirect flow সংশোধন।
- Employer verification পরিবর্তন Admin-only করা হয়েছে (Migration 006)।
- Interview তৈরি ও application status update একটি database transaction-এ নেওয়া হয়েছে।
- ভবিষ্যৎ interview date এবং salary range validation যোগ।
- Profile row-এর অপ্রয়োজনীয় direct insert privilege প্রত্যাহার।
- Applicant নিজের storage path-এর ব্যর্থ CV upload পরিষ্কার করতে পারবে।

## ২৮ ডিসেম্বর ২০২৬ — Migration 007
- Admin-এর চাকরি প্রকাশ/অবস্থা পরিবর্তনের সময় `jobs.employer_id` পড়ার জন্য প্রয়োজনীয় authenticated column permission যোগ করা হয়েছে।
- Public anonymous role-কে অতিরিক্ত employer তথ্যের অনুমতি দেওয়া হয়নি।

- Preflight এবং README-তে Migration 007-এর উপস্থিতি ও ক্রম যাচাই যুক্ত/সংশোধন করা হয়েছে।

## ২৮ ডিসেম্বর ২০২৬ — শেষ source-level hardening
- Job search query-তে filter expression ভাঙতে পারে এমন control characters সরানো ও query length সীমিত করা হয়েছে।
- নতুন job তৈরির সময় title/country/description length, future application deadline এবং ISO currency code validation যোগ করা হয়েছে।
- Preflight পুনরায় চালানো হয়েছে: ২৩টি required file check সফল।
- Global TypeScript transpiler দিয়ে ২০টি TS/TSX source file parse করা হয়েছে: ০ syntax diagnostic।
- `npm install` ১২০ সেকেন্ডে timeout হয়েছে; production build এখনো চালানো যায়নি।


## 2026-12-29
- Employer Portal page and Admin-controlled employer membership assignment added.
- Added SQL Migration 008 with employer-scoped RLS policies and audit logging.
- Employer access is intentionally read-only for jobs/application summaries; private CVs and status decisions remain Admin/staff-controlled.

## ২০২৬-১২-৩১ — মোবাইল-সেশন সোর্স যাচাই ও CI সংশোধন
- `package.json`-এ `npm run check` script যোগ করা হয়েছে; এটি পূর্ণ TypeScript type-check চালাবে (`tsc --noEmit`)।
- GitHub Actions workflow থেকে npm cache option সরানো হয়েছে, কারণ repository-তে lockfile নেই এবং cache setup lockfile খুঁজে ব্যর্থ হতে পারে।
- Preflight পুনরায় চালানো হয়েছে; ২৫টি required file check PASS।
- ২১টি TS/TSX ফাইলের syntax parse-এ ০ diagnostic এবং relative import path check-এ unresolved ০।
- Dependencies অনুপস্থিত ও npm registry DNS/network সীমাবদ্ধতার কারণে production build এখনো চালানো যায়নি; এই পরিবর্তন build সফল হয়েছে এমন দাবি করে না।
