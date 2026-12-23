import { requireSupabase } from './supabase'
import type { AuditRecord, SurveyDraft, SurveyResponse } from './types'

function normalizeFlags(row: SurveyResponse): SurveyResponse {
  const flags = row.quality_flags
  return {
    ...row,
    quality_flags: Array.isArray(flags) ? flags : [],
  }
}

export async function fetchResponses(): Promise<SurveyResponse[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('survey_responses')
    .select('*')
    .order('respondent_id', { ascending: true })

  if (error) throw error
  return ((data ?? []) as SurveyResponse[]).map(normalizeFlags)
}

export async function submitPublicSurvey(draft: SurveyDraft): Promise<void> {
  const client = requireSupabase()
  const payload = {
    ...draft,
    source: 'online',
    status: 'submitted',
    is_test: false,
    is_locked: false,
    locale: draft.locale ?? 'bilingual',
    q1_planning_other_text: draft.q1_planning_other ? draft.q1_planning_other_text?.trim() || null : null,
    q1_booking_other_text: draft.q1_booking_other ? draft.q1_booking_other_text?.trim() || null : null,
    q1_booking_ai_assistant: null,
  }

  const { error } = await client.from('survey_responses').insert(payload)
  if (error) throw error
}

export async function saveAdminResponse(draft: SurveyDraft & { id?: string }): Promise<void> {
  const client = requireSupabase()
  const payload = {
    ...draft,
    source: draft.source ?? 'admin',
    status: draft.status ?? 'submitted',
    is_test: Boolean(draft.is_test),
    is_locked: Boolean(draft.is_locked),
    q1_planning_other_text: draft.q1_planning_other_text?.trim() || null,
    q1_booking_other_text: draft.q1_booking_other_text?.trim() || null,
  }

  if (draft.id) {
    const updatePayload = { ...payload }
    delete (updatePayload as { id?: string }).id
    const { error } = await client.from('survey_responses').update(updatePayload).eq('id', draft.id)
    if (error) throw error
    return
  }

  const { error } = await client.from('survey_responses').insert({
    ...payload,
    respondent_id: draft.respondent_id?.trim() || undefined,
  })
  if (error) throw error
}

export async function deleteAdminResponse(id: string): Promise<void> {
  const client = requireSupabase()
  const { error } = await client.from('survey_responses').delete().eq('id', id)
  if (error) throw error
}

export async function fetchAuditRecords(): Promise<AuditRecord[]> {
  const client = requireSupabase()
  const { data, error } = await client
    .from('survey_response_audit')
    .select('*')
    .order('acted_at', { ascending: false })
    .limit(200)

  if (error) throw error
  return (data ?? []) as AuditRecord[]
}
