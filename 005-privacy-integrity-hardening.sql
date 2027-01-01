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
