# CAF OVERSEAS Job Portal — সর্বশেষ যাচাই

তারিখ: ২৯ ডিসেম্বর ২০২৬

## এই পরিবেশে যাচাই করা গেছে
- `node scripts/preflight.mjs` সফল: ২৫টি আবশ্যক ফাইল ও মূল কনফিগারেশন উপস্থিত।
- Migration 001–008 আলাদা ফাইল হিসেবে আছে এবং `CAF-OVERSEAS-SUPABASE-SETUP.sql`-এ ০০৮-সহ যুক্ত আছে।
- Supabase-এর Project URL, publishable key এবং site URL-এর environment variable নাম `.env.local`-এ আছে। এই ফাইলে থাকা মান ZIP-এ অন্তর্ভুক্ত করা হয়নি।
- Employer Portal-এর সোর্সে শুধু সীমিত application summary view ব্যবহার করা হয়েছে; আবেদনকারীর ব্যক্তিগত পরিচয়/CV ফিল্ড ওই view-তে নেই।

## এখনো সফলভাবে যাচাই করা যায়নি
- `npm install` ব্যর্থ: `EAI_AGAIN registry.npmjs.org` (DNS/network সমস্যা)।
- Dependencies না থাকায় `tsc --noEmit` এবং `next build` সফলভাবে চালানো যায়নি। TypeScript syntax parse হওয়া পূর্ণ typecheck-এর বিকল্প নয়।
- Supabase-এ Migration 008 প্রয়োগ ও RLS বাস্তব user session দিয়ে পরীক্ষা করা হয়নি।
- Signup/login, আবেদন, private file upload/download, Admin/Employer flow end-to-end পরীক্ষা হয়নি।
- Email/WhatsApp provider এবং production hosting যুক্ত হয়নি।

## Supabase-এ পরবর্তী নিরাপদ ধাপ
এই নির্দিষ্ট Job Portal project-এ 001–007 আগে চালানো হয়েছে বলে জানা আছে। তাই সেগুলো আবার চালাবেন না। 008 চালানোর আগে বর্তমান database backup/export নিন; এরপর শুধু `008-employer-portal-access.sql` Supabase SQL Editor-এ চালান। এটি আলাদা accounting project-এ চালাবেন না।

## Production release gate
Production-এ প্রকাশের আগে dependency install, typecheck, production build, Supabase migration, RLS negative tests (অন্য employer/applicant-এর তথ্য পড়া যাবে না), private storage tests, এবং বাস্তব email configuration সফল হওয়া আবশ্যক।
