-- 停止记录答卷修改审计，并移除审计表。
drop trigger if exists trg_audit_survey_response on public.survey_responses;
drop function if exists public.audit_survey_response();
drop table if exists public.survey_response_audit;
