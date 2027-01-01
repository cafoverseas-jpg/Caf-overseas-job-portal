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
