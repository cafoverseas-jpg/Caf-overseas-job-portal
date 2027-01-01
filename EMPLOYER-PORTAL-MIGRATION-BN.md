# Employer Portal — Migration 008

এই migration-টি শুধুমাত্র `caf-overseas-job-portal` নামে আলাদা Job Portal Supabase project-এ চালাবেন। CAF Overseas-এর পুরোনো Accounting/Management project-এ কখনো চালাবেন না।

## ইতিমধ্যে 001–007 চালানো থাকলে
শুধু `008-employer-portal-access.sql` ফাইলের সম্পূর্ণ SQL Supabase SQL Editor-এ চালান। 001–007 আবার চালাবেন না।

## নিরাপত্তা
Employer সদস্য Admin দ্বারা যুক্ত হবে। Employer Portal-এ প্রতিষ্ঠান, নিজের প্রতিষ্ঠানের চাকরি এবং সীমিত আবেদন-সারাংশ দেখা যাবে। আবেদন-সারাংশের View-তে আবেদনকারীর নাম, ফোন, ইমেইল, applicant_id, অভিজ্ঞতার বিবরণ বা CV/ডকুমেন্টের পথ নেই। প্রার্থীর ব্যক্তিগত তথ্য ও নথি Admin/Staff-এর নিয়ন্ত্রণে থাকবে।

## Employer account যুক্ত করার নিয়ম
1. ব্যবহারকারীকে আগে Applicant হিসেবে নিবন্ধন করতে হবে।
2. ইমেইল verification সম্পন্ন করতে হবে।
3. Admin Panel → Employer account যুক্ত করুন থেকে প্রতিষ্ঠান, যাচাইকৃত ইমেইল ও ভূমিকা নির্বাচন করতে হবে।
4. ব্যবহারকারী লগইন করে `/employer` খুলবেন।

Migration চালানোর পর SQL Editor-এ যাচাই:

```sql
select table_name from information_schema.views
where table_schema='public' and table_name='employer_application_summaries';
```

View-টি তালিকায় এলে তৈরি হয়েছে। বাস্তব Auth/RLS পরীক্ষা ও production build আলাদাভাবে করতে হবে।
