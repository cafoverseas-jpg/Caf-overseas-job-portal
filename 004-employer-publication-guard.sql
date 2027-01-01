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
