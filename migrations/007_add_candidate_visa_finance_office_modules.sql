-- Additive CAF Overseas business modules. Existing recruitment tables remain unchanged.
create sequence if not exists public.candidate_code_seq;

create table if not exists public.candidate_profiles (
  user_id uuid primary key references public.profiles(id) on delete cascade,
  candidate_code text unique, date_of_birth date, nationality text, passport_number text,
  passport_expiry date, present_address text, permanent_address text, education_summary text,
  skills text[] not null default '{}', updated_at timestamptz not null default now()
);
create or replace function public.assign_candidate_code()
returns trigger language plpgsql security invoker set search_path = public
as $$
begin
  if new.candidate_code is null then new.candidate_code := 'CAF-C-' || lpad(nextval('public.candidate_code_seq')::text, 6, '0'); end if;
  new.updated_at := now(); return new;
end;
$$;
drop trigger if exists candidate_profiles_assign_code on public.candidate_profiles;
create trigger candidate_profiles_assign_code before insert or update on public.candidate_profiles for each row execute function public.assign_candidate_code();

create table if not exists public.visa_cases (
 id uuid primary key default gen_random_uuid(), application_id uuid not null unique references public.applications(id) on delete restrict,
 candidate_id uuid not null references public.profiles(id) on delete restrict, employer_id uuid references public.employers(id) on delete set null,
 destination_country text not null, job_title text, current_stage text not null default 'selection'
 check(current_stage in ('selection','documents','medical','visa','ticket','departure','completed','on_hold','cancelled')),
 case_reference text unique, notes text, opened_by uuid references auth.users(id), created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.visa_case_events (
 id uuid primary key default gen_random_uuid(), visa_case_id uuid not null references public.visa_cases(id) on delete cascade,
 stage text not null check(stage in ('selection','documents','medical','visa','ticket','departure','completed','on_hold','cancelled')),
 event_status text not null default 'pending' check(event_status in ('pending','in_progress','completed','blocked')),
 event_date date, reference_number text, notes text, updated_by uuid references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.finance_accounts (
 id uuid primary key default gen_random_uuid(), account_name text not null,
 account_type text not null check(account_type in ('cash','bank','mobile_finance','other')),
 currency char(3) not null default 'BDT', opening_balance numeric(14,2) not null default 0 check(opening_balance>=0),
 is_active boolean not null default true, created_at timestamptz not null default now()
);
create table if not exists public.finance_transactions (
 id uuid primary key default gen_random_uuid(), account_id uuid not null references public.finance_accounts(id) on delete restrict,
 candidate_id uuid references public.profiles(id) on delete set null,
 transaction_type text not null check(transaction_type in ('income','expense','transfer_in','transfer_out')),
 category text not null, amount numeric(14,2) not null check(amount>0), currency char(3) not null default 'BDT',
 transaction_date date not null default current_date, reference_number text, description text,
 created_by uuid not null references auth.users(id), created_at timestamptz not null default now()
);
create index if not exists finance_transactions_date_idx on public.finance_transactions(transaction_date desc);
create index if not exists finance_transactions_candidate_idx on public.finance_transactions(candidate_id);
create table if not exists public.business_invoices (
 id uuid primary key default gen_random_uuid(), invoice_number text not null unique,
 candidate_id uuid references public.profiles(id) on delete set null, issue_date date not null default current_date, due_date date,
 currency char(3) not null default 'BDT', subtotal numeric(14,2) not null default 0 check(subtotal>=0),
 discount numeric(14,2) not null default 0 check(discount>=0), total numeric(14,2) not null default 0 check(total>=0),
 status text not null default 'draft' check(status in ('draft','issued','part_paid','paid','cancelled')),
 notes text, created_by uuid not null references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.business_invoice_items (
 id uuid primary key default gen_random_uuid(), invoice_id uuid not null references public.business_invoices(id) on delete cascade,
 description text not null, quantity numeric(12,2) not null default 1 check(quantity>0),
 unit_price numeric(14,2) not null check(unit_price>=0), line_total numeric(14,2) not null check(line_total>=0)
);
create table if not exists public.business_receipts (
 id uuid primary key default gen_random_uuid(), receipt_number text not null unique,
 invoice_id uuid references public.business_invoices(id) on delete set null,
 candidate_id uuid references public.profiles(id) on delete set null,
 account_id uuid not null references public.finance_accounts(id) on delete restrict,
 amount numeric(14,2) not null check(amount>0), currency char(3) not null default 'BDT',
 received_date date not null default current_date, payment_method text not null default 'cash'
 check(payment_method in ('cash','bank','mobile_finance','other')),
 reference_number text, notes text, received_by uuid not null references auth.users(id), created_at timestamptz not null default now()
);
create table if not exists public.office_employees (
 id uuid primary key default gen_random_uuid(), employee_code text not null unique, full_name text not null,
 phone text, email text, designation text, joining_date date, monthly_salary numeric(14,2) not null default 0 check(monthly_salary>=0),
 employment_status text not null default 'active' check(employment_status in ('active','inactive','left')),
 created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.employee_payments (
 id uuid primary key default gen_random_uuid(), employee_id uuid not null references public.office_employees(id) on delete restrict,
 payment_month date not null, base_salary numeric(14,2) not null default 0 check(base_salary>=0),
 bonus numeric(14,2) not null default 0 check(bonus>=0), advance numeric(14,2) not null default 0 check(advance>=0),
 deduction numeric(14,2) not null default 0 check(deduction>=0), net_paid numeric(14,2) not null check(net_paid>=0),
 paid_date date, account_id uuid references public.finance_accounts(id) on delete restrict, notes text,
 created_by uuid not null references auth.users(id), created_at timestamptz not null default now(), unique(employee_id,payment_month)
);
alter table public.candidate_profiles enable row level security;
create policy candidate_profile_self_or_staff on public.candidate_profiles for select to authenticated
using(user_id=(select auth.uid()) or (select public.portal_is_staff()));
create policy candidate_profile_self_insert on public.candidate_profiles for insert to authenticated
with check(user_id=(select auth.uid()) and exists(select 1 from public.profiles p where p.id=(select auth.uid()) and p.role='applicant'));
create policy candidate_profile_self_update on public.candidate_profiles for update to authenticated
using(user_id=(select auth.uid()) or (select public.portal_is_staff()))
with check(user_id=(select auth.uid()) or (select public.portal_is_staff()));
do $$
declare t text;
begin
 foreach t in array array['visa_cases','visa_case_events','finance_accounts','finance_transactions','business_invoices','business_invoice_items','business_receipts','office_employees','employee_payments'] loop
  execute format('alter table public.%I enable row level security',t);
  execute format('create policy %I on public.%I for all to authenticated using ((select public.portal_is_staff())) with check ((select public.portal_is_staff()))',t||'_staff_all',t);
 end loop;
end $$;
create index if not exists visa_cases_candidate_idx on public.visa_cases(candidate_id);
create index if not exists visa_case_events_case_idx on public.visa_case_events(visa_case_id,created_at desc);
create index if not exists business_invoices_candidate_idx on public.business_invoices(candidate_id);
create index if not exists business_receipts_candidate_idx on public.business_receipts(candidate_id);
