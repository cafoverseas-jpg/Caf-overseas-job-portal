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
