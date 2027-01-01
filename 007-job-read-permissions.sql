-- CAF OVERSEAS Job Portal — migration 007.
-- Fixes authenticated staff lookup of jobs.employer_id used by the admin workflow.
-- Apply ONLY in the dedicated Job Portal Supabase project, after migrations 001-006.
begin;

-- The admin action checks that an employer is verified before publishing a job.
-- Applicants/public visitors do not need this column; authenticated RLS still
-- restricts unpublished jobs to staff and published jobs to public policy.
grant select (employer_id) on public.jobs to authenticated;

commit;
