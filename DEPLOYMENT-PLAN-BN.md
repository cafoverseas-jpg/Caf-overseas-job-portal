# CAF OVERSEAS Job Portal — চালুর প্রস্তুতি পরিকল্পনা

এই ফাইলটি ডেভেলপমেন্ট ও বাস্তব চালুর মধ্যে কী কী ধাপ বাকি তা নথিভুক্ত করে। কোনো ধাপ সম্পন্ন হয়েছে বলা যাবে না যতক্ষণ না বাস্তবে পরীক্ষা করা হয়।

## বর্তমান কোডে থাকা অংশ
- Next.js App Router ভিত্তিক responsive public website
- বাংলা public landing page এবং published job search/detail
- Supabase Auth-ভিত্তিক applicant registration/login ও dashboard
- আবেদন জমা, server-generated Application ID, status history
- private candidate document upload এবং staff/admin-এর short-lived signed URL access
- Admin: employer record, verification status, draft vacancy, publish/pause/close, application review, interview scheduling, CSV export
- SQL trigger থেকে in-app notification এবং audit event

## বাস্তবে চালুর জন্য আবশ্যক ধাপ
1. **নতুন Supabase project** তৈরি করতে হবে; পুরোনো CAF accounting project থেকে সম্পূর্ণ আলাদা রাখতে হবে।
2. এই project-এর SQL migration চালিয়ে schema, RLS এবং private bucket তৈরি করতে হবে।
3. Supabase Auth-এ email confirmation, password policy, site URL এবং callback URL সেট করতে হবে।
4. প্রথম প্রশাসনিক account তৈরি করে verified email মিলিয়ে role `admin` নির্ধারণ করতে হবে।
5. Vercel বা সমমানের hosting-এ project deploy করে public environment variables যোগ করতে হবে। Secret/service-role key browser-এ কখনো যাবে না।
6. Applicant, staff, admin এবং logged-out session দিয়ে RLS ও file access penetration checks করতে হবে।
7. SMTP provider configure করে email verification, application receipt এবং status/interview email delivery যোগ ও পরীক্ষা করতে হবে।
8. Domain কিনে DNS, HTTPS এবং canonical site URL configure করতে হবে। Domain purchase-এর আগে registrar availability/trademark যাচাই এবং মালিকের অনুমোদন লাগবে।
9. Employer verification ও recruitment licensing evidence যাচাই করে তবেই vacancy publish করতে হবে।
10. Backup, privacy retention/deletion, incident response, support contacts এবং production monitoring চালু করতে হবে।

## বাস্তব সীমাবদ্ধতা
এই development environment-এ Supabase account, hosting account, domain registrar এবং SMTP credentials-এর অনুমোদিত সংযোগ নেই। তাই migration চালানো, live build, security test, email delivery বা public deployment এখনো করা হয়নি। Package registry-তে network/cache access না থাকায় dependencies install এবং Next.js build-ও সম্পন্ন হয়নি।
