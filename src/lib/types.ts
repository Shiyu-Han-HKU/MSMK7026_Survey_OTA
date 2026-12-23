export type StaffRole = 'viewer' | 'admin'
export type ResponseSource = 'historical' | 'online' | 'admin'
export type ResponseStatus = 'submitted' | 'invalid' | 'archived'
export type Q4Choice = 'A' | 'B' | 'C' | 'D'

export interface SurveyResponse {
  id: string
  respondent_id: string
  source: ResponseSource
  status: ResponseStatus
  is_test: boolean
  is_locked: boolean
  locale: string | null
  submitted_at: string | null
  imported_at: string | null
  updated_at: string
  quality_flags: string[]

  q1_planning_social_media: boolean | null
  q1_planning_ai_assistant: boolean | null
  q1_planning_search_maps: boolean | null
  q1_planning_ecommerce: boolean | null
  q1_planning_ota: boolean | null
  q1_planning_supplier_website: boolean | null
  q1_planning_other: boolean | null
  q1_planning_other_text: string | null

  q1_booking_social_media: boolean | null
  q1_booking_ai_assistant: boolean | null
  q1_booking_ai_redirect: boolean | null
  q1_booking_ai_direct: boolean | null
  q1_booking_search_maps: boolean | null
  q1_booking_ecommerce: boolean | null
  q1_booking_ota: boolean | null
  q1_booking_supplier_website: boolean | null
  q1_booking_other: boolean | null
  q1_booking_other_text: string | null

  q2_info_search: number | null
  q2_transport_coordination: number | null
  q2_travel_companions: number | null
  q2_service_benefits: number | null
  q2_total_cost_estimation: number | null
  q2_budget_satisfaction: number | null

  q3_option_a: boolean | null
  q3_option_b: boolean | null
  q3_option_c: boolean | null
  q3_option_d: boolean | null
  q3_option_e: boolean | null
  q3_option_f: boolean | null
  q3_option_g: boolean | null

  q4_choice: Q4Choice | null
  q4_option_a: boolean | null
  q4_option_b: boolean | null
  q4_option_c: boolean | null
  q4_option_d: boolean | null
}

export type SurveyDraft = Omit<
  SurveyResponse,
  'id' | 'respondent_id' | 'source' | 'status' | 'is_test' | 'is_locked' | 'submitted_at' | 'imported_at' | 'updated_at' | 'quality_flags'
> & {
  respondent_id?: string
  source?: ResponseSource
  status?: ResponseStatus
  is_test?: boolean
  is_locked?: boolean
}

export interface AuditRecord {
  id: string
  response_id: string | null
  respondent_id: string | null
  action: 'insert' | 'update' | 'delete'
  actor_id: string | null
  acted_at: string
  before_data: Record<string, unknown> | null
  after_data: Record<string, unknown> | null
}

export interface OptionStat {
  key: string
  label: string
  labelZh: string
  count: number
  percent: number
  validN: number
}

export interface LikertStat {
  key: string
  label: string
  labelZh: string
  validN: number
  counts: [number, number, number, number, number]
  percents: [number, number, number, number, number]
  highDifficultyPercent: number
  lowDifficultyPercent: number
  average: number | null
}
