import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
const required = [
  'src/app/page.tsx','src/app/jobs/page.tsx','src/app/jobs/[id]/page.tsx',
  'src/app/(auth)/login/page.tsx','src/app/(auth)/register/page.tsx',
  'src/app/(auth)/forgot-password/page.tsx','src/app/(auth)/reset-password/page.tsx',
  'src/app/dashboard/page.tsx','src/app/admin/page.tsx',
  'src/app/api/admin/export-applications/route.ts','src/app/privacy/page.tsx',
  'src/app/terms/page.tsx','src/lib/supabase/client.ts','src/lib/supabase/server.ts',
  'src/middleware.ts','.env.example','001_job_portal_schema.sql',
  '002-security-and-notifications.sql','003-column-access-hardening.sql',
  '004-employer-publication-guard.sql','005-privacy-integrity-hardening.sql',
  '006-transactional-interview-and-admin-guard.sql','007-job-read-permissions.sql','008-employer-portal-access.sql','src/app/employer/page.tsx'
];
const missing = required.filter(file => !existsSync(join(process.cwd(), file)));
if (missing.length) {
  console.error('Missing required project files:\n' + missing.map(x => ` - ${x}`).join('\n'));
  process.exit(1);
}
const env = readFileSync('.env.example','utf8');
if (!env.includes('NEXT_PUBLIC_SUPABASE_URL') || !env.includes('NEXT_PUBLIC_SUPABASE_ANON_KEY')) {
  console.error('.env.example is missing the public Supabase configuration names.'); process.exit(1);
}
const callback = readFileSync('src/app/auth/callback/route.ts','utf8');
if (!callback.includes("!next.startsWith('//')")) {
  console.error('Auth callback must reject protocol-relative redirect targets.'); process.exit(1);
}
const client = readFileSync('src/lib/supabase/client.ts','utf8');
if (client.includes('SUPABASE_SERVICE_ROLE_KEY')) {
  console.error('Service-role key must never be referenced by the browser client.'); process.exit(1);
}
const migration7 = readFileSync('007-job-read-permissions.sql','utf8');
if (!migration7.includes('grant select (employer_id) on public.jobs to authenticated')) {
  console.error('Migration 007 must grant only the employer_id column required by staff workflows.'); process.exit(1);
}
const sql = readFileSync('001_job_portal_schema.sql','utf8');
for (const value of ['interview_scheduled','selected','rejected','completed','withdrawn']) {
  if (!sql.includes(value)) { console.error(`Missing application status: ${value}`); process.exit(1); }
}
const applicationTrigger = readFileSync('002-security-and-notifications.sql','utf8');
if (!applicationTrigger.includes("new.application_number := 'CAF-'") || !applicationTrigger.includes('create or replace function public.portal_application_before_insert')) {
  console.error('Application reference must be generated server-side on every insert.'); process.exit(1);
}
const migration8 = readFileSync('008-employer-portal-access.sql','utf8');
for (const value of ['employer_members','portal_admin_add_employer_member','portal_is_employer_member']) {
  if (!migration8.includes(value)) { console.error(`Migration 008 is missing ${value}.`); process.exit(1); }
}
const employerPage = readFileSync('src/app/employer/page.tsx','utf8');
if (!employerPage.includes("profile.role !== 'employer'") || !employerPage.includes("employer_members")) {
  console.error('Employer portal role and membership checks are required.'); process.exit(1);
}
console.log(`Preflight passed: ${required.length} required files and core configuration checks.`);
