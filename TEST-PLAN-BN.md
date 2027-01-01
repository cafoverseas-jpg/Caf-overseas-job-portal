# CAF OVERSEAS Job Portal — Test Plan

এই checklist নতুন আলাদা Supabase staging project-এ migration চালানোর পর ব্যবহার করতে হবে। Production data দিয়ে পরীক্ষা করবেন না।

## Authentication
- [ ] নতুন applicant signup করলে `profiles.role=applicant` তৈরি হয়।
- [ ] Email verification callback-এর পর session তৈরি হয়।
- [ ] ভুল password-এ login ব্যর্থ হয়; logged-out user dashboard-এ ঢুকতে পারে না।
- [ ] Applicant metadata দিয়ে `role=admin` পাঠালেও role applicant-ই থাকে।
- [ ] Logout করলে session শেষ হয়।

## Applicant isolation
- [ ] Applicant A শুধু নিজের profile, application, interview, notification ও document metadata দেখতে পারে।
- [ ] Applicant B-এর application ID অনুমান করেও A-এর তথ্য পড়া যায় না।
- [ ] Applicant অন্য user-এর নামে application insert করতে পারে না।
- [ ] একই job-এ একই applicant-এর duplicate application আটকে যায়।
- [ ] Expired, paused, closed বা draft job-এ application insert ব্যর্থ হয়।
- [ ] Consent ছাড়া application insert ব্যর্থ হয়।

## Document security
- [ ] Applicant নিজের user ID দিয়ে শুরু হওয়া storage path-এ অনুমোদিত file upload করতে পারে।
- [ ] অন্য user-এর folder-এ upload ব্যর্থ হয়।
- [ ] Anonymous user private bucket পড়তে পারে না।
- [ ] Applicant অন্য applicant-এর file পড়তে পারে না।
- [ ] Staff/Admin signed URL কেবল অল্প সময়ের জন্য কাজ করে।
- [ ] ১০ MB-এর বেশি এবং unsupported MIME type-এর upload প্রত্যাখ্যাত হয়।
- [ ] File content malware scan/validation deployment-এ যোগ করা হয়েছে।

## Employer and job controls
- [ ] Pending বা rejected employer-এর অধীনে job publish ব্যর্থ হয়।
- [ ] Verification reference ছাড়া employer-কে verified করা যায় না।
- [ ] Verified employer-এর published job থাকলে employer status downgrade ব্যর্থ হয়।
- [ ] Draft/paused/closed job public list-এ দেখা যায় না।
- [ ] Public user job create/update/delete করতে পারে না।

## Admin and workflow
- [ ] Applicant admin page access পায় না।
- [ ] Staff application status পরিবর্তন করতে পারে; history ও notification তৈরি হয়।
- [ ] Applicant notification ও status dashboard-এ দেখতে পায়।
- [ ] Staff interview schedule করতে পারে; applicant dashboard-এ সময় দেখা যায়।
- [ ] CSV export শুধু staff/admin পায় এবং spreadsheet formula injection neutralize হয়।
- [ ] Admin role কেবল নির্দিষ্ট verified account-কে দেওয়া হয়েছে।

## Release checks
- [ ] `npm run verify:source`
- [ ] `npm run typecheck`
- [ ] `npm run build`
- [ ] Dependency audit, backup/restore, monitoring ও incident response test
- [ ] Privacy/Terms, consent, data retention, BMET/recruitment compliance legal review

এই checklist-এ কোনো box tick করা মানে সংশ্লিষ্ট test বাস্তবে চালিয়ে ফলাফল নথিভুক্ত করা হয়েছে। Source code থাকলেই test pass হয়েছে ধরে নেবেন না।


## অতিরিক্ত Migration 006 পরীক্ষা
- [ ] Staff user employer verification পরিবর্তন করতে পারে না।
- [ ] Admin reference সহ employer verified করতে পারে।
- [ ] Past interview date প্রত্যাখ্যাত হয়।
- [ ] Interview insert ব্যর্থ হলে application status অপরিবর্তিত থাকে।
- [ ] Interview তৈরি হলে application status একই transaction-এ `interview_scheduled` হয়।
- [ ] Applicant অন্য user-এর storage path মুছতে পারে না।
