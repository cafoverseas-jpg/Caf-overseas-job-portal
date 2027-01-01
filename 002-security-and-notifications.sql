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
