# CAF OVERSEAS — নিরাপত্তা ও পরিচালনা চেকলিস্ট

## আবশ্যিক নিরাপত্তা
- [ ] Accounting Supabase project থেকে সম্পূর্ণ আলাদা Job Portal project ব্যবহার।
- [ ] Supabase Auth-এ email confirmation চালু এবং redirect URL-এ `/auth/callback` যোগ।
- [ ] প্রথম Admin role কেবল যাচাইকৃত account-এ SQL Editor থেকে নির্ধারণ; public signup থেকে role গ্রহণ নয়।
- [ ] `candidate-documents` bucket private; public URL নিষিদ্ধ; signed URL স্বল্পমেয়াদি।
- [ ] Admin/Staff account-এ শক্তিশালী password ও MFA চালু।
- [ ] Database migrations 001, 002, 003, 004 ক্রমানুসারে নতুন project-এ চালিয়ে RLS পরীক্ষা।
- [ ] `SUPABASE_SERVICE_ROLE_KEY` কোনো client bundle, GitHub repo বা public log-এ না রাখা।
- [ ] Employer-এর পরিচয়, recruitment authorization, demand letter, salary, visa/permit ও প্রাসঙ্গিক BMET/সরকারি অনুমোদন যাচাই না করে বিজ্ঞপ্তি publish নয়।
- [ ] CV/পাসপোর্ট/সার্টিফিকেটে access log, retention period এবং deletion request process নির্ধারণ।
- [ ] নিয়মিত database backup এবং restore drill।

## অপারেশনাল সীমাবদ্ধতা
- এই সোর্সে Applicant registration/login, application tracking, CV upload, staff employer/job/application management এবং CSV export রয়েছে।
- SMTP/WhatsApp-এর বাইরের ডেলিভারি provider এখনো সংযুক্ত নয়; database-এর in-app notification-ই বর্তমান notification ব্যবস্থা।
- Employer self-service panel, payment collection এবং public job auto-verification অন্তর্ভুক্ত নয়।
- বাস্তব Supabase project-এ migration ও RLS test এবং hosting deployment না হওয়া পর্যন্ত production-ready হিসেবে গণ্য করা যাবে না।
