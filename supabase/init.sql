-- MSMK7026 旅行调研问卷数据库初始化
-- 在 Supabase SQL Editor 中完整执行本文件，然后再执行 seed_historical.sql。
-- 匿名用户只能提交问卷；查看者与管理员通过 staff_roles 授权。

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- 角色表
-- ---------------------------------------------------------------------------
create table if not exists public.staff_roles (
  user_id uuid primary key references auth.users (id) on delete cascade,
  role text not null check (role in ('viewer', 'admin')),
  created_at timestamptz not null default now()
);

comment on table public.staff_roles is 'Dashboard 查看者与 Admin 管理员角色，不向匿名用户开放。';

-- ---------------------------------------------------------------------------
-- 答卷表：一行一位受访者
-- 多选字段使用 boolean，未作答保存 NULL，不自动写成 false。
-- 历史矩阵中的 0/1 按原值导入为 false/true。
-- ---------------------------------------------------------------------------
create table if not exists public.survey_responses (
  id uuid primary key default gen_random_uuid(),
  respondent_id text not null unique,
  source text not null check (source in ('historical', 'online', 'admin')),
  status text not null default 'submitted' check (status in ('submitted', 'invalid', 'archived')),
  is_test boolean not null default false,
  is_locked boolean not null default false,
  locale text,
  submitted_at timestamptz,
  imported_at timestamptz,
  updated_at timestamptz not null default now(),
  quality_flags jsonb not null default '[]'::jsonb,

  q1_planning_social_media boolean,
  q1_planning_ai_assistant boolean,
  q1_planning_search_maps boolean,
  q1_planning_ecommerce boolean,
  q1_planning_ota boolean,
  q1_planning_supplier_website boolean,
  q1_planning_other boolean,
  q1_planning_other_text text,

  q1_booking_social_media boolean,
  q1_booking_ai_assistant boolean,
  q1_booking_ai_redirect boolean,
  q1_booking_ai_direct boolean,
  q1_booking_search_maps boolean,
  q1_booking_ecommerce boolean,
  q1_booking_ota boolean,
  q1_booking_supplier_website boolean,
  q1_booking_other boolean,
  q1_booking_other_text text,

  q2_info_search smallint,
  q2_transport_coordination smallint,
  q2_travel_companions smallint,
  q2_service_benefits smallint,
  q2_total_cost_estimation smallint,
  q2_budget_satisfaction smallint,

  q3_option_a boolean,
  q3_option_b boolean,
  q3_option_c boolean,
  q3_option_d boolean,
  q3_option_e boolean,
  q3_option_f boolean,
  q3_option_g boolean,

  q4_choice text,
  q4_option_a boolean,
  q4_option_b boolean,
  q4_option_c boolean,
  q4_option_d boolean,

  constraint q2_info_search_range check (q2_info_search is null or q2_info_search between 1 and 5),
  constraint q2_transport_coordination_range check (q2_transport_coordination is null or q2_transport_coordination between 1 and 5),
  constraint q2_travel_companions_range check (q2_travel_companions is null or q2_travel_companions between 1 and 5),
  constraint q2_service_benefits_range check (q2_service_benefits is null or q2_service_benefits between 1 and 5),
  constraint q2_total_cost_estimation_range check (q2_total_cost_estimation is null or q2_total_cost_estimation between 1 and 5),
  constraint q2_budget_satisfaction_range check (q2_budget_satisfaction is null or q2_budget_satisfaction between 1 and 5),
  constraint q4_choice_allowed check (q4_choice is null or q4_choice in ('A', 'B', 'C', 'D'))
);

comment on table public.survey_responses is '旅行规划与预订问卷逐人答卷。历史数据保留原始字段，不补造拆分答案。';
comment on column public.survey_responses.q1_booking_ai_assistant is '历史矩阵原始字段 Q1_Booking_AI_Assistant。新问卷按 Survey.docx 拆成 redirect / direct，不回填历史答卷。';

create index if not exists survey_responses_status_idx on public.survey_responses (status, is_test, source);
create index if not exists survey_responses_submitted_at_idx on public.survey_responses (submitted_at desc);

-- ---------------------------------------------------------------------------
-- 审计表
-- ---------------------------------------------------------------------------
create table if not exists public.survey_response_audit (
  id uuid primary key default gen_random_uuid(),
  response_id uuid,
  respondent_id text,
  action text not null check (action in ('insert', 'update', 'delete')),
  actor_id uuid,
  acted_at timestamptz not null default now(),
  before_data jsonb,
  after_data jsonb
);

create index if not exists survey_response_audit_acted_at_idx on public.survey_response_audit (acted_at desc);
create index if not exists survey_response_audit_respondent_idx on public.survey_response_audit (respondent_id);

-- ---------------------------------------------------------------------------
-- 辅助函数
-- ---------------------------------------------------------------------------
create or replace function public.is_staff(required_roles text[])
returns boolean
language sql
stable
security invoker
set search_path = public
as $$
  select exists (
    select 1
    from public.staff_roles
    where user_id = (select auth.uid())
      and role = any(required_roles)
  );
$$;

create or replace function public.touch_survey_response()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
begin
  new.updated_at := now();
  if new.submitted_at is null and new.source = 'online' then
    new.submitted_at := now();
  end if;
  if new.respondent_id is null or btrim(new.respondent_id) = '' then
    new.respondent_id := 'ONL-' || upper(substr(replace(gen_random_uuid()::text, '-', ''), 1, 10));
  end if;
  return new;
end;
$$;

create or replace function public.flag_survey_quality()
returns trigger
language plpgsql
security invoker
set search_path = public
as $$
declare
  flags jsonb := '[]'::jsonb;
  q4_count integer := 0;
begin
  -- 只标记质量问题，不改写原始答案。
  if new.q3_option_g is true and (
    new.q3_option_a is true or new.q3_option_b is true or new.q3_option_c is true
    or new.q3_option_d is true or new.q3_option_e is true or new.q3_option_f is true
  ) then
    flags := flags || '["q3_none_conflict"]'::jsonb;
  end if;

  q4_count :=
    (case when new.q4_option_a is true then 1 else 0 end) +
    (case when new.q4_option_b is true then 1 else 0 end) +
    (case when new.q4_option_c is true then 1 else 0 end) +
    (case when new.q4_option_d is true then 1 else 0 end);

  if q4_count = 0 then
    flags := flags || '["q4_unanswered"]'::jsonb;
  elsif q4_count > 1 then
    flags := flags || '["q4_multiple_selected"]'::jsonb;
  end if;

  new.quality_flags := flags;
  return new;
end;
$$;

create or replace function public.audit_survey_response()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    insert into public.survey_response_audit (response_id, respondent_id, action, actor_id, after_data)
    values (new.id, new.respondent_id, 'insert', auth.uid(), to_jsonb(new));
    return new;
  elsif tg_op = 'UPDATE' then
    insert into public.survey_response_audit (response_id, respondent_id, action, actor_id, before_data, after_data)
    values (new.id, new.respondent_id, 'update', auth.uid(), to_jsonb(old), to_jsonb(new));
    return new;
  elsif tg_op = 'DELETE' then
    insert into public.survey_response_audit (response_id, respondent_id, action, actor_id, before_data)
    values (old.id, old.respondent_id, 'delete', auth.uid(), to_jsonb(old));
    return old;
  end if;
  return null;
end;
$$;

-- 审计函数必须由触发器调用。撤销公开执行权限，避免被当作 Data API 接口。
revoke all on function public.audit_survey_response() from public, anon, authenticated;

drop trigger if exists trg_touch_survey_response on public.survey_responses;
create trigger trg_touch_survey_response
before insert or update on public.survey_responses
for each row execute function public.touch_survey_response();

drop trigger if exists trg_flag_survey_quality on public.survey_responses;
create trigger trg_flag_survey_quality
before insert or update on public.survey_responses
for each row execute function public.flag_survey_quality();

drop trigger if exists trg_audit_survey_response on public.survey_responses;
create trigger trg_audit_survey_response
after insert or update or delete on public.survey_responses
for each row execute function public.audit_survey_response();

-- ---------------------------------------------------------------------------
-- 权限与 RLS
-- ---------------------------------------------------------------------------
alter table public.staff_roles enable row level security;
alter table public.survey_responses enable row level security;
alter table public.survey_response_audit enable row level security;

revoke all on table public.staff_roles from anon, authenticated, public;
revoke all on table public.survey_responses from anon, authenticated, public;
revoke all on table public.survey_response_audit from anon, authenticated, public;

grant select on table public.staff_roles to authenticated;
grant insert on table public.survey_responses to anon;
grant select, insert, update, delete on table public.survey_responses to authenticated;
grant select on table public.survey_response_audit to authenticated;
grant execute on function public.is_staff(text[]) to authenticated, anon;

drop policy if exists staff_roles_select_own on public.staff_roles;
create policy staff_roles_select_own
on public.staff_roles
for select
to authenticated
using ((select auth.uid()) = user_id);

drop policy if exists survey_anon_insert on public.survey_responses;
create policy survey_anon_insert
on public.survey_responses
for insert
to anon
with check (
  source = 'online'
  and status = 'submitted'
  and is_test = false
  and is_locked = false
);

drop policy if exists survey_viewer_select on public.survey_responses;
create policy survey_viewer_select
on public.survey_responses
for select
to authenticated
using (
  (select public.is_staff(array['viewer']))
  and status = 'submitted'
  and is_test = false
);

drop policy if exists survey_admin_select on public.survey_responses;
create policy survey_admin_select
on public.survey_responses
for select
to authenticated
using ((select public.is_staff(array['admin'])));

drop policy if exists survey_admin_insert on public.survey_responses;
create policy survey_admin_insert
on public.survey_responses
for insert
to authenticated
with check ((select public.is_staff(array['admin'])));

drop policy if exists survey_admin_update on public.survey_responses;
create policy survey_admin_update
on public.survey_responses
for update
to authenticated
using ((select public.is_staff(array['admin'])))
with check ((select public.is_staff(array['admin'])));

drop policy if exists survey_admin_delete on public.survey_responses;
create policy survey_admin_delete
on public.survey_responses
for delete
to authenticated
using ((select public.is_staff(array['admin'])));

drop policy if exists audit_admin_select on public.survey_response_audit;
create policy audit_admin_select
on public.survey_response_audit
for select
to authenticated
using ((select public.is_staff(array['admin'])));

-- ---------------------------------------------------------------------------
-- Realtime
-- ---------------------------------------------------------------------------
alter table public.survey_responses replica identity full;

do $$
begin
  if not exists (
    select 1
    from pg_publication_tables
    where pubname = 'supabase_realtime'
      and schemaname = 'public'
      and tablename = 'survey_responses'
  ) then
    alter publication supabase_realtime add table public.survey_responses;
  end if;
end $$;

-- ---------------------------------------------------------------------------
-- 初始化账号后，把 Auth 用户 UUID 写入角色表。将下面的占位符换成真实 UUID。
-- insert into public.staff_roles (user_id, role) values
--   ('VIEWER_USER_UUID', 'viewer'),
--   ('ADMIN_USER_UUID', 'admin');
-- ---------------------------------------------------------------------------
