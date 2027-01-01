-- Run after 001 and 002 in the NEW portal Supabase project only.
-- Restrict anonymous and applicant access to public job fields; staff actions still use RLS.
revoke all on public.jobs from anon, authenticated;
grant select (id,title,country,city,category,employment_type,vacancies,salary_min,salary_max,salary_currency,salary_notes,description,requirements,benefits,application_deadline,status,published_at,created_at,updated_at) on public.jobs to anon,authenticated;
grant insert (employer_id,title,country,city,category,employment_type,vacancies,salary_min,salary_max,salary_currency,salary_notes,description,requirements,benefits,application_deadline,status,created_by,published_at) on public.jobs to authenticated;
grant update (employer_id,title,country,city,category,employment_type,vacancies,salary_min,salary_max,salary_currency,salary_notes,description,requirements,benefits,application_deadline,status,published_at) on public.jobs to authenticated;
-- Do not grant applicants direct writes to application history or interview records.
revoke insert,update,delete on public.application_status_history from anon,authenticated;
revoke insert,update,delete on public.interviews from anon,authenticated;
grant select,insert,update,delete on public.interviews to authenticated;
