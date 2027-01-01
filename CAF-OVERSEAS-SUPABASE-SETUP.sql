-- CAF OVERSEAS Job Portal: combined migrations 001–008. Run only in the dedicated Job Portal Supabase project.


-- ==================== 001_job_portal_schema.sql ====================

-- CAF OVERSEAS Job Portal — isolated Supabase project only.
-- IMPORTANT: Run in a NEW Supabase project, never in the existing accounting project.
-- This migration creates the core schema, RLS, private document storage and safe status history.
begin;
create extension if not exists pgcrypto;

do $$ begin
  create type public.portal_role as enum ('applicant','staff','admin','employer');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.job_state as enum ('draft','published','paused','closed','archived');
exception when duplicate_object then null; end $$;
do $$ begin
  create type public.application_state as enum ('submitted','under_review','shortlisted','interview_scheduled','selected','rejected','completed','withdrawn');
exception when duplicate_object then null; end $$;

create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  phone text,
  preferred_language text not null default 'bn' check (preferred_language in ('bn','en')),
  role public.portal_role not null default 'applicant',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists public.employers (
  id uuid primary key default gen_random_uuid(),
  company_name text not null,
  country text not null,
  contact_name text,
  contact_email text,
  contact_phone text,
  verification_status text not null default 'pending' check (verification_status in ('pending','verified','rejected')),
  created_at timestamptz not null default now()
);
create table if not exists public.jobs (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid references public.employers(id) on delete restrict,
  title text not null,
  country text not null,
  city text,
  category text,
  employment_type text,
  vacancies integer check (vacancies is null or vacancies >= 0),
  salary_min numeric(12,2),
  salary_max numeric(12,2),
  salary_currency text not null default 'BDT',
  salary_notes text,
  description text not null,
  requirements text,
  benefits text,
  application_deadline date,
  status public.job_state not null default 'draft',
  created_by uuid references auth.users(id),
  published_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check (salary_min is null or salary_min >= 0),
  check (salary_max is null or salary_max >= 0),
  check (salary_min is null or salary_max is null or salary_max >= salary_min)
);
create table if not exists public.applications (
  id uuid primary key default gen_random_uuid(),
  application_number text not null unique,
  applicant_id uuid not null references public.profiles(id) on delete restrict,
  job_id uuid not null references public.jobs(id) on delete restrict,
  status public.application_state not null default 'submitted',
  experience_summary text,
  consent_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique(applicant_id, job_id)
);
create table if not exists public.application_status_history (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  old_status public.application_state,
  new_status public.application_state not null,
  note text,
  changed_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.private_documents (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  application_id uuid references public.applications(id) on delete cascade,
  document_type text not null check (document_type in ('cv','passport','certificate','photo','other')),
  storage_path text not null unique,
  original_filename text not null,
  mime_type text not null,
  file_size_bytes bigint not null check (file_size_bytes between 1 and 10485760),
  uploaded_at timestamptz not null default now()
);
create table if not exists public.interviews (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  scheduled_at timestamptz not null,
  mode text not null check (mode in ('in_person','video','phone')),
  location_or_link text,
  notes text,
  created_by uuid references auth.users(id),
  created_at timestamptz not null default now()
);
create table if not exists public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  title text not null,
  body text not null,
  read_at timestamptz,
  created_at timestamptz not null default now()
);
create table if not exists public.audit_events (
  id bigint generated always as identity primary key,
  actor_id uuid references auth.users(id),
  event_type text not null,
  entity_type text not null,
  entity_id uuid,
  details jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now()
);

create index if not exists jobs_public_search_idx on public.jobs(status,country,category,published_at desc);
create index if not exists applications_applicant_idx on public.applications(applicant_id,created_at desc);
create index if not exists applications_job_idx on public.applications(job_id,status);
create index if not exists status_history_idx on public.application_status_history(application_id,created_at desc);
create index if not exists notifications_user_idx on public.notifications(user_id,created_at desc);

-- Helpers use a fixed search_path and are not executable by anonymous users.
create or replace function public.portal_is_staff()
returns boolean language sql stable security definer set search_path=public,auth as $$
  select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role in ('staff','admin'))
$$;
create or replace function public.portal_is_admin()
returns boolean language sql stable security definer set search_path=public,auth as $$
  select exists(select 1 from public.profiles p where p.id=auth.uid() and p.role='admin')
$$;
revoke all on function public.portal_is_staff() from public,anon;
revoke all on function public.portal_is_admin() from public,anon;
grant execute on function public.portal_is_staff() to authenticated;
grant execute on function public.portal_is_admin() to authenticated;

-- Reject applications for unpublished/expired vacancies, even if a client bypasses the UI.
create or replace function public.portal_validate_application()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if not exists (select 1 from public.jobs j where j.id=new.job_id and j.status='published'
                 and (j.application_deadline is null or j.application_deadline>=current_date)) then
    raise exception 'এই চাকরির বিজ্ঞপ্তিতে বর্তমানে আবেদন গ্রহণ করা হচ্ছে না';
  end if;
  if new.applicant_id <> auth.uid() then
    raise exception 'নিজের অ্যাকাউন্ট ছাড়া অন্য কারও নামে আবেদন করা যাবে না';
  end if;
  return new;
end $$;
drop trigger if exists applications_validate on public.applications;
create trigger applications_validate before insert on public.applications
for each row execute function public.portal_validate_application();

-- Ensure private document object paths are scoped to the authenticated applicant.
create or replace function public.portal_validate_document_path()
returns trigger language plpgsql as $$
begin
  if new.applicant_id <> auth.uid() or split_part(new.storage_path,'/',1) <> auth.uid()::text then
    raise exception 'ডকুমেন্টের storage path অবশ্যই নিজের user ID দিয়ে শুরু হতে হবে';
  end if;
  return new;
end $$;
drop trigger if exists private_documents_validate_path on public.private_documents;
create trigger private_documents_validate_path before insert on public.private_documents
for each row execute function public.portal_validate_document_path();

-- Automatically create a basic applicant profile on signup. Role is never taken from signup metadata.
create or replace function public.portal_handle_new_user()
returns trigger language plpgsql security definer set search_path=public,auth as $$
begin
  insert into public.profiles(id,full_name,phone)
  values(new.id,coalesce(new.raw_user_meta_data->>'full_name',''),new.raw_user_meta_data->>'phone')
  on conflict(id) do nothing;
  return new;
end $$;
drop trigger if exists portal_auth_user_created on auth.users;
create trigger portal_auth_user_created after insert on auth.users
for each row execute function public.portal_handle_new_user();

-- Create immutable public-facing application reference and initial history entry.
create or replace function public.portal_application_before_insert()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.application_number is null or trim(new.application_number)='' then
    new.application_number := 'CAF-' || to_char(now(),'YYMM') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8));
  end if;
  new.status := 'submitted';
  return new;
end $$;
drop trigger if exists applications_before_insert on public.applications;
create trigger applications_before_insert before insert on public.applications
for each row execute function public.portal_application_before_insert();
create or replace function public.portal_application_history()
returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op='INSERT' then
    insert into public.application_status_history(application_id,old_status,new_status,changed_by)
    values(new.id,null,new.status,auth.uid());
  elsif new.status is distinct from old.status then
    insert into public.application_status_history(application_id,old_status,new_status,changed_by)
    values(new.id,old.status,new.status,auth.uid());
  end if;
  return new;
end $$;
drop trigger if exists applications_history on public.applications;
create trigger applications_history after insert or update of status on public.applications
for each row execute function public.portal_application_history();

-- RLS everywhere; policies grant only what the UI needs.
do $$ declare t text; begin
  foreach t in array array['profiles','employers','jobs','applications','application_status_history','private_documents','interviews','notifications','audit_events'] loop
    execute format('alter table public.%I enable row level security',t);
  end loop;
end $$;

-- Public users may browse published vacancies only.
drop policy if exists jobs_public_read on public.jobs;
create policy jobs_public_read on public.jobs for select to anon,authenticated using(status='published' and (application_deadline is null or application_deadline>=current_date));
drop policy if exists jobs_staff_all on public.jobs;
create policy jobs_staff_all on public.jobs for all to authenticated using(public.portal_is_staff()) with check(public.portal_is_staff());

-- Applicant profile: own record only; role cannot be changed by client because column grants omit role.
drop policy if exists profile_read_own_or_staff on public.profiles;
create policy profile_read_own_or_staff on public.profiles for select to authenticated using(id=auth.uid() or public.portal_is_staff());
drop policy if exists profile_update_own on public.profiles;
create policy profile_update_own on public.profiles for update to authenticated using(id=auth.uid()) with check(id=auth.uid());
drop policy if exists profile_staff_update on public.profiles;
create policy profile_staff_update on public.profiles for update to authenticated using(public.portal_is_staff()) with check(public.portal_is_staff());

-- Applicants create and view only their own applications. Staff can manage all applications.
drop policy if exists applications_read_own_or_staff on public.applications;
create policy applications_read_own_or_staff on public.applications for select to authenticated using(applicant_id=auth.uid() or public.portal_is_staff());
drop policy if exists applications_insert_own on public.applications;
create policy applications_insert_own on public.applications for insert to authenticated with check(applicant_id=auth.uid() and status='submitted');
drop policy if exists applications_staff_update on public.applications;
create policy applications_staff_update on public.applications for update to authenticated using(public.portal_is_staff()) with check(public.portal_is_staff());

-- History is read-only for applicants; status updates write history through trigger.
drop policy if exists history_read_own_or_staff on public.application_status_history;
create policy history_read_own_or_staff on public.application_status_history for select to authenticated
using(public.portal_is_staff() or exists(select 1 from public.applications a where a.id=application_id and a.applicant_id=auth.uid()));

-- Private document metadata visible only to its owner and staff.
drop policy if exists documents_read_own_or_staff on public.private_documents;
create policy documents_read_own_or_staff on public.private_documents for select to authenticated using(applicant_id=auth.uid() or public.portal_is_staff());
drop policy if exists documents_insert_own on public.private_documents;
create policy documents_insert_own on public.private_documents for insert to authenticated with check(applicant_id=auth.uid());
drop policy if exists documents_staff_manage on public.private_documents;
create policy documents_staff_manage on public.private_documents for all to authenticated using(public.portal_is_staff()) with check(public.portal_is_staff());

-- Interview details and notifications are private.
drop policy if exists interviews_read_own_or_staff on public.interviews;
create policy interviews_read_own_or_staff on public.interviews for select to authenticated
using(public.portal_is_staff() or exists(select 1 from public.applications a where a.id=application_id and a.applicant_id=auth.uid()));
drop policy if exists interviews_staff_manage on public.interviews;
create policy interviews_staff_manage on public.interviews for all to authenticated using(public.portal_is_staff()) with check(public.portal_is_staff());
drop policy if exists notifications_own on public.notifications;
create policy notifications_own on public.notifications for select to authenticated using(user_id=auth.uid());
drop policy if exists notifications_update_own on public.notifications;
create policy notifications_update_own on public.notifications for update to authenticated using(user_id=auth.uid()) with check(user_id=auth.uid());

-- Employer records and audit trail are staff-only; no public employer portal until identity verification workflow is approved.
drop policy if exists employers_staff on public.employers;
create policy employers_staff on public.employers for all to authenticated using(public.portal_is_staff()) with check(public.portal_is_staff());
drop policy if exists audit_admin_read on public.audit_events;
create policy audit_admin_read on public.audit_events for select to authenticated using(public.portal_is_admin());

-- Column-level grants prevent privilege escalation via profile.role and restrict applicant writes.
revoke all on all tables in schema public from anon,authenticated;
grant select on public.jobs to anon,authenticated;
grant select,update(full_name,phone,preferred_language),insert on public.profiles to authenticated;
grant select,insert on public.applications to authenticated;
grant select on public.application_status_history to authenticated;
grant select,insert on public.private_documents to authenticated;
grant select on public.interviews to authenticated;
grant select,update(read_at) on public.notifications to authenticated;
grant select,insert,update,delete on public.jobs,public.employers,public.interviews,public.private_documents to authenticated;
grant select,update on public.applications to authenticated;
grant select on public.audit_events to authenticated;

-- Private bucket: max 10 MB; allow CV and standard document formats only. No public URL access.
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('candidate-documents','candidate-documents',false,10485760,
 array['application/pdf','application/msword','application/vnd.openxmlformats-officedocument.wordprocessingml.document','image/jpeg','image/png'])
on conflict(id) do update set public=false,file_size_limit=10485760,
 allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists candidate_docs_read on storage.objects;
create policy candidate_docs_read on storage.objects for select to authenticated
using(bucket_id='candidate-documents' and (split_part(name,'/',1)=auth.uid()::text or public.portal_is_staff()));
drop policy if exists candidate_docs_insert on storage.objects;
create policy candidate_docs_insert on storage.objects for insert to authenticated
with check(bucket_id='candidate-documents' and split_part(name,'/',1)=auth.uid()::text);
drop policy if exists candidate_docs_update on storage.objects;
create policy candidate_docs_update on storage.objects for update to authenticated
using(bucket_id='candidate-documents' and (split_part(name,'/',1)=auth.uid()::text or public.portal_is_staff()))
with check(bucket_id='candidate-documents' and (split_part(name,'/',1)=auth.uid()::text or public.portal_is_staff()));

commit;

-- AFTER FIRST ADMIN SIGNS UP:
-- Run this separately in Supabase SQL Editor, replacing the email with the verified admin email.
-- update public.profiles p set role='admin'
-- from auth.users u where p.id=u.id and u.email='YOUR-ADMIN-EMAIL';
-- Keep the service_role key server-side only. Never put it in browser code.


-- ==================== 002-security-and-notifications.sql ====================

-- Apply ONLY to the separate CAF OVERSEAS Job Portal Supabase project.
begin;
create or replace function public.portal_application_before_insert() returns trigger language plpgsql security definer set search_path=public as $$ begin new.application_number := 'CAF-' || to_char(now(),'YYMM') || '-' || upper(substr(replace(gen_random_uuid()::text,'-',''),1,8)); new.status := 'submitted'; new.consent_at := coalesce(new.consent_at,now()); return new; end $$;
create or replace function public.portal_touch_updated_at() returns trigger language plpgsql set search_path=public as $$ begin new.updated_at=now(); return new; end $$;
drop trigger if exists profiles_touch_updated_at on public.profiles; create trigger profiles_touch_updated_at before update on public.profiles for each row execute function public.portal_touch_updated_at();
drop trigger if exists jobs_touch_updated_at on public.jobs; create trigger jobs_touch_updated_at before update on public.jobs for each row execute function public.portal_touch_updated_at();
drop trigger if exists applications_touch_updated_at on public.applications; create trigger applications_touch_updated_at before update on public.applications for each row execute function public.portal_touch_updated_at();
create or replace function public.portal_notify_application_status() returns trigger language plpgsql security definer set search_path=public as $$ begin if new.status is distinct from old.status then insert into public.notifications(user_id,title,body) values(new.applicant_id,'আবেদনের অবস্থা পরিবর্তিত হয়েছে','আপনার আবেদন '||new.application_number||' এর নতুন অবস্থা: '||new.status); end if; return new; end $$;
drop trigger if exists applications_status_notification on public.applications; create trigger applications_status_notification after update of status on public.applications for each row execute function public.portal_notify_application_status();
commit;


-- ==================== 003-column-access-hardening.sql ====================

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


-- ==================== 004-employer-publication-guard.sql ====================

-- Apply ONLY in the separate Job Portal project after migrations 001-003.
begin;
alter table public.employers add column if not exists verification_reference text;
alter table public.employers add column if not exists verified_by uuid references auth.users(id);
alter table public.employers add column if not exists verified_at timestamptz;
create or replace function public.portal_validate_job_publication()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.status='published' then
  if new.employer_id is null or not exists(select 1 from public.employers e where e.id=new.employer_id and e.verification_status='verified') then
   raise exception 'প্রকাশের আগে নিয়োগকর্তাকে যাচাই করতে হবে';
  end if;
  if new.published_at is null then new.published_at=now(); end if;
 end if;
 new.updated_at=now(); return new;
end $$;
drop trigger if exists jobs_require_verified_employer on public.jobs;
create trigger jobs_require_verified_employer before insert or update of status,employer_id on public.jobs for each row execute function public.portal_validate_job_publication();
create or replace function public.portal_mark_employer_verification()
returns trigger language plpgsql security definer set search_path=public as $$
begin
 if new.verification_status='verified' and old.verification_status is distinct from 'verified' then
  new.verified_at=now(); new.verified_by=auth.uid();
 elsif new.verification_status<>'verified' then new.verified_at=null; new.verified_by=null;
 end if;
 return new;
end $$;
drop trigger if exists employers_mark_verified on public.employers;
create trigger employers_mark_verified before update of verification_status on public.employers for each row execute function public.portal_mark_employer_verification();
commit;


-- ==================== 005-privacy-integrity-hardening.sql ====================

-- Apply ONLY after migrations 001-004 in the NEW CAF OVERSEAS Job Portal project.
-- Protects applicant/document relationships and makes staff status changes auditable.
begin;

create or replace function public.portal_validate_document_owner()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
  if new.applicant_id <> auth.uid() then
    raise exception 'শুধু নিজের নামে ডকুমেন্ট যোগ করা যাবে';
  end if;
  if split_part(new.storage_path,'/',1) <> auth.uid()::text then
    raise exception 'ডকুমেন্টের স্টোরেজ পাথ অবৈধ';
  end if;
  if new.application_id is not null and not exists (
    select 1 from public.applications a
    where a.id=new.application_id and a.applicant_id=auth.uid()
  ) then
    raise exception 'অন্য আবেদনকারীর আবেদনে ডকুমেন্ট যুক্ত করা যাবে না';
  end if;
  return new;
end;
$$;
drop trigger if exists private_documents_validate_path on public.private_documents;
create trigger private_documents_validate_path
before insert or update of applicant_id,application_id,storage_path
on public.private_documents for each row
execute function public.portal_validate_document_owner();

-- Never allow applicants to change an application after submission.
drop policy if exists applications_staff_update on public.applications;
create policy applications_staff_update on public.applications
for update to authenticated
using (public.portal_is_staff())
with check (public.portal_is_staff());

-- Audit every status transition without storing passport/CV contents in the audit table.
create or replace function public.portal_audit_application_status()
returns trigger
language plpgsql
security definer
set search_path=public
as $$
begin
  if new.status is distinct from old.status then
    insert into public.audit_events(actor_id,event_type,entity_type,entity_id,details)
    values(auth.uid(),'application_status_changed','application',new.id,
      jsonb_build_object('from',old.status,'to',new.status,'application_number',new.application_number));
  end if;
  return new;
end;
$$;
drop trigger if exists applications_audit_status on public.applications;
create trigger applications_audit_status
after update of status on public.applications
for each row execute function public.portal_audit_application_status();

-- Prevent accidental public access to private candidate bucket objects.
update storage.buckets
set public=false,
    file_size_limit=10485760,
    allowed_mime_types=array[
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'image/jpeg',
      'image/png'
    ]
where id='candidate-documents';

commit;


-- ==================== 006-transactional-interview-and-admin-guard.sql ====================

-- CAF OVERSEAS Job Portal — migration 006.
-- Apply ONLY after migrations 001-005 in the dedicated Job Portal Supabase project.
-- This migration must never be run in the CAF accounting/management project.
begin;

-- Only admins may approve/reject employer verification. Staff may still create employer records.
create or replace function public.portal_guard_employer_verification()
returns trigger
language plpgsql
security definer
set search_path=public,auth
as $$
begin
  if (new.verification_status is distinct from old.verification_status
      or new.verification_reference is distinct from old.verification_reference)
     and not public.portal_is_admin() then
    raise exception 'নিয়োগকর্তার যাচাই অবস্থা পরিবর্তনের অনুমতি শুধু Admin-এর';
  end if;
  if new.verification_status='verified'
     and coalesce(trim(new.verification_reference),'')='' then
    raise exception 'যাচাই সম্পন্ন করতে রেফারেন্স নম্বর আবশ্যক';
  end if;
  return new;
end;
$$;
drop trigger if exists employers_admin_verification_only on public.employers;
create trigger employers_admin_verification_only
before update of verification_status,verification_reference on public.employers
for each row execute function public.portal_guard_employer_verification();

-- Interview insert and application status transition happen in one database transaction.
create or replace function public.portal_schedule_interview(
  p_application_id uuid,
  p_scheduled_at timestamptz,
  p_mode text,
  p_location_or_link text default null,
  p_notes text default null
)
returns uuid
language plpgsql
security definer
set search_path=public,auth
as $$
declare
  v_interview_id uuid;
begin
  if auth.uid() is null or not public.portal_is_staff() then
    raise exception 'এই কাজের অনুমতি নেই';
  end if;
  if p_scheduled_at is null or p_scheduled_at <= now() then
    raise exception 'সাক্ষাৎকারের সময় ভবিষ্যতের হতে হবে';
  end if;
  if p_mode is null or p_mode not in ('in_person','video','phone') then
    raise exception 'সাক্ষাৎকারের মাধ্যম সঠিক নয়';
  end if;
  if not exists (
    select 1 from public.applications a
    where a.id=p_application_id and a.status not in ('rejected','withdrawn','completed')
  ) then
    raise exception 'আবেদনটি পাওয়া যায়নি অথবা সাক্ষাৎকারের জন্য উপযুক্ত নয়';
  end if;

  insert into public.interviews(application_id,scheduled_at,mode,location_or_link,notes,created_by)
  values(p_application_id,p_scheduled_at,p_mode,nullif(trim(p_location_or_link),''),nullif(trim(p_notes),''),auth.uid())
  returning id into v_interview_id;

  update public.applications
  set status='interview_scheduled'
  where id=p_application_id;

  return v_interview_id;
end;
$$;
revoke all on function public.portal_schedule_interview(uuid,timestamptz,text,text,text) from public,anon;
grant execute on function public.portal_schedule_interview(uuid,timestamptz,text,text,text) to authenticated;

-- Applicants do not need to insert profile rows manually; the auth trigger creates them.
revoke insert on public.profiles from anon,authenticated;

-- Permit an applicant to clean up only their own failed CV upload.
drop policy if exists candidate_docs_delete_own on storage.objects;
create policy candidate_docs_delete_own on storage.objects
for delete to authenticated
using (bucket_id='candidate-documents' and split_part(name,'/',1)=auth.uid()::text);

commit;


-- ==================== 007-job-read-permissions.sql ====================

-- CAF OVERSEAS Job Portal — migration 007.
-- Fixes authenticated staff lookup of jobs.employer_id used by the admin workflow.
-- Apply ONLY in the dedicated Job Portal Supabase project, after migrations 001-006.
begin;

-- The admin action checks that an employer is verified before publishing a job.
-- Applicants/public visitors do not need this column; authenticated RLS still
-- restricts unpublished jobs to staff and published jobs to public policy.
grant select (employer_id) on public.jobs to authenticated;

commit;


-- ==================== 008-employer-portal-access.sql ====================

-- CAF OVERSEAS Job Portal — Migration 008
-- Controlled employer portal: membership is granted only by Admin.
-- Run only in the dedicated caf-overseas-job-portal Supabase project.
begin;

create table if not exists public.employer_members (
  id uuid primary key default gen_random_uuid(),
  employer_id uuid not null references public.employers(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  member_role text not null default 'manager' check (member_role in ('owner','manager','viewer')),
  created_at timestamptz not null default now(),
  unique (employer_id, user_id)
);

alter table public.employer_members enable row level security;

create or replace function public.portal_is_employer_member(target_employer_id uuid)
returns boolean language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from public.employer_members m
    where m.employer_id = target_employer_id and m.user_id = auth.uid());
$$;
revoke all on function public.portal_is_employer_member(uuid) from public, anon;
grant execute on function public.portal_is_employer_member(uuid) to authenticated;

drop policy if exists employer_members_self_read on public.employer_members;
create policy employer_members_self_read on public.employer_members for select to authenticated
using (user_id = auth.uid() or public.portal_is_admin());
drop policy if exists employer_members_admin_manage on public.employer_members;
create policy employer_members_admin_manage on public.employer_members for all to authenticated
using (public.portal_is_admin()) with check (public.portal_is_admin());
grant select, insert, update, delete on public.employer_members to authenticated;

drop policy if exists employers_member_read on public.employers;
create policy employers_member_read on public.employers for select to authenticated
using (public.portal_is_employer_member(id));
drop policy if exists jobs_employer_read on public.jobs;
create policy jobs_employer_read on public.jobs for select to authenticated
using (public.portal_is_employer_member(employer_id));
-- Never expose the applications base table to employers: row-level security alone
-- cannot hide applicant_id or other sensitive columns. Employers use a narrow view.
drop policy if exists applications_employer_read on public.applications;
drop view if exists public.employer_application_summaries;
create view public.employer_application_summaries
with (security_barrier = true) as
select a.id, a.application_number, a.status, a.created_at, j.id as job_id,
       j.title as job_title, j.employer_id
from public.applications a
join public.jobs j on j.id = a.job_id
where public.portal_is_employer_member(j.employer_id);
revoke all on public.employer_application_summaries from public, anon;
grant select on public.employer_application_summaries to authenticated;
-- The view intentionally omits applicant_id, name, phone, email, experience,
-- documents and all other candidate-identifying information.

-- Admin assigns an existing, verified email account to an employer organisation.
create or replace function public.portal_admin_add_employer_member(
  p_employer_id uuid, p_email text, p_member_role text default 'manager'
) returns uuid
language plpgsql security definer set search_path = public, auth
as $$
declare target_user_id uuid;
begin
  if not public.portal_is_admin() then raise exception 'শুধু Admin নিয়োগকর্তা সদস্য যুক্ত করতে পারবেন'; end if;
  if p_member_role not in ('owner','manager','viewer') then raise exception 'অবৈধ সদস্যের ভূমিকা'; end if;
  if not exists (select 1 from public.employers e where e.id=p_employer_id) then raise exception 'প্রতিষ্ঠানটি পাওয়া যায়নি'; end if;
  select id into target_user_id from auth.users where lower(email)=lower(trim(p_email)) and email_confirmed_at is not null;
  if target_user_id is null then raise exception 'এই ইমেইলে যাচাইকৃত অ্যাকাউন্ট পাওয়া যায়নি'; end if;
  update public.profiles set role='employer' where id=target_user_id;
  insert into public.employer_members(employer_id,user_id,member_role)
  values(p_employer_id,target_user_id,p_member_role)
  on conflict(employer_id,user_id) do update set member_role=excluded.member_role;
  insert into public.audit_events(actor_id,event_type,entity_type,entity_id,details)
  values(auth.uid(),'employer_member_assigned','employer',p_employer_id,
    jsonb_build_object('user_id',target_user_id,'email',lower(trim(p_email)),'member_role',p_member_role));
  return target_user_id;
end $$;
revoke all on function public.portal_admin_add_employer_member(uuid,text,text) from public, anon;
grant execute on function public.portal_admin_add_employer_member(uuid,text,text) to authenticated;

-- Employers can read only their own organisation's jobs and related applications.
-- They cannot publish jobs, change application status, read private CV objects,
-- manage memberships, or modify verification status. Those actions remain Admin/staff-only.
commit;
