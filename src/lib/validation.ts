import { BOOKING_CHANNELS, PLANNING_CHANNELS, Q2_TASKS, Q3_OPTIONS } from './surveySchema'
import type { SurveyDraft, SurveyResponse } from './types'

export interface ValidationIssue {
  field: string
  messageZh: string
  messageEn: string
}

function selectedCount(record: Record<string, unknown>, keys: readonly string[]): number {
  return keys.filter((key) => record[key] === true).length
}

function answeredMulti(record: Record<string, unknown>, keys: readonly string[]): boolean {
  return keys.some((key) => record[key] === true || record[key] === false)
}

export function validateSurvey(draft: SurveyDraft, options?: { requireComplete?: boolean }): ValidationIssue[] {
  const requireComplete = options?.requireComplete ?? true
  const issues: ValidationIssue[] = []
  const record = draft as unknown as Record<string, unknown>

  const planningKeys = PLANNING_CHANNELS.map((item) => item.key)
  const bookingKeys = BOOKING_CHANNELS.map((item) => item.key)

  if (requireComplete && selectedCount(record, planningKeys) === 0) {
    issues.push({
      field: 'q1_planning',
      messageZh: '请至少选择一个旅行规划渠道。',
      messageEn: 'Please select at least one planning channel.',
    })
  }

  if (requireComplete && selectedCount(record, bookingKeys) === 0 && draft.q1_booking_ai_assistant !== true) {
    issues.push({
      field: 'q1_booking',
      messageZh: '请至少选择一个预订及购买入口。',
      messageEn: 'Please select at least one booking channel.',
    })
  }

  if (draft.q1_planning_other && !draft.q1_planning_other_text?.trim()) {
    issues.push({
      field: 'q1_planning_other_text',
      messageZh: '选择“其他”规划渠道时，请填写具体内容。',
      messageEn: 'Please specify the other planning channel.',
    })
  }

  if (draft.q1_booking_other && !draft.q1_booking_other_text?.trim()) {
    issues.push({
      field: 'q1_booking_other_text',
      messageZh: '选择“其他”预订入口时，请填写具体内容。',
      messageEn: 'Please specify the other booking channel.',
    })
  }

  for (const task of Q2_TASKS) {
    const value = draft[task.key]
    if (requireComplete && (value === null || value === undefined)) {
      issues.push({
        field: task.key,
        messageZh: `请为“${task.zh}”选择一个评分。`,
        messageEn: `Please rate: ${task.en}.`,
      })
    } else if (value !== null && value !== undefined && (!Number.isInteger(value) || value < 1 || value > 5)) {
      issues.push({
        field: task.key,
        messageZh: `“${task.zh}”的评分必须是 1 到 5 的整数。`,
        messageEn: `${task.en} must be an integer from 1 to 5.`,
      })
    }
  }

  const q3Keys = Q3_OPTIONS.map((item) => item.key)
  if (requireComplete && selectedCount(record, q3Keys) === 0) {
    issues.push({
      field: 'q3',
      messageZh: '请至少选择一项旅行经历；如均未遇到，请只选择 G。',
      messageEn: 'Please select at least one travel experience, or select G only.',
    })
  }

  if (draft.q3_option_g && selectedCount(record, q3Keys.filter((key) => key !== 'q3_option_g')) > 0) {
    issues.push({
      field: 'q3',
      messageZh: '选择 G“以上情况均未遇到”时，不能同时选择 A–F。',
      messageEn: 'If G is selected, A–F cannot be selected.',
    })
  }

  const q4Flags = [draft.q4_option_a, draft.q4_option_b, draft.q4_option_c, draft.q4_option_d]
  const q4Selected = q4Flags.filter((value) => value === true).length
  if (requireComplete && !draft.q4_choice && q4Selected !== 1) {
    issues.push({
      field: 'q4',
      messageZh: '请选择一项最符合您通常行为的酒店权益了解方式。',
      messageEn: 'Please select one option that best describes your usual behaviour.',
    })
  } else if (requireComplete && q4Selected > 1) {
    issues.push({
      field: 'q4',
      messageZh: 'Q4 为单选题，只能选择一项。',
      messageEn: 'Q4 is a single-choice question.',
    })
  }

  if (!requireComplete) {
    // Admin 编辑历史答卷时允许保留原始不完整或冲突记录，但仍拦截明显非法值。
    void answeredMulti
  }

  return issues
}

export function collectQualityFlags(response: Pick<SurveyResponse, 'q3_option_a' | 'q3_option_b' | 'q3_option_c' | 'q3_option_d' | 'q3_option_e' | 'q3_option_f' | 'q3_option_g' | 'q4_option_a' | 'q4_option_b' | 'q4_option_c' | 'q4_option_d'>): string[] {
  const flags: string[] = []
  if (response.q3_option_g && (response.q3_option_a || response.q3_option_b || response.q3_option_c || response.q3_option_d || response.q3_option_e || response.q3_option_f)) {
    flags.push('q3_none_conflict')
  }
  const q4Count = [response.q4_option_a, response.q4_option_b, response.q4_option_c, response.q4_option_d].filter((value) => value === true).length
  if (q4Count === 0) flags.push('q4_unanswered')
  if (q4Count > 1) flags.push('q4_multiple_selected')
  return flags
}

export function applyQ4Choice(draft: SurveyDraft, choice: SurveyDraft['q4_choice']): SurveyDraft {
  return {
    ...draft,
    q4_choice: choice,
    q4_option_a: choice === 'A',
    q4_option_b: choice === 'B',
    q4_option_c: choice === 'C',
    q4_option_d: choice === 'D',
  }
}
