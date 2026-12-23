export const PLANNING_CHANNELS = [
  { key: 'q1_planning_social_media', textKey: null, en: 'Social media and travel guides', zh: '社交媒体及旅行攻略' },
  { key: 'q1_planning_ai_assistant', textKey: null, en: 'AI assistants (travel advice and product recommendations)', zh: 'AI 助手（提供旅行建议及产品推荐）' },
  { key: 'q1_planning_search_maps', textKey: null, en: 'Search engines and maps', zh: '搜索引擎及地图' },
  { key: 'q1_planning_ecommerce', textKey: null, en: 'E-commerce platforms', zh: '电商平台' },
  { key: 'q1_planning_ota', textKey: null, en: 'Online travel agencies (OTAs)', zh: '在线旅游平台（OTA）' },
  { key: 'q1_planning_supplier_website', textKey: null, en: 'Supplier websites (e.g. airline or hotel websites)', zh: '供应商官网（如航空公司、酒店官网）' },
  { key: 'q1_planning_other', textKey: 'q1_planning_other_text', en: 'Other', zh: '其他' },
] as const

export const BOOKING_CHANNELS = [
  { key: 'q1_booking_social_media', textKey: null, en: 'Recommendations and links from social media', zh: '社交媒体推荐及链接' },
  { key: 'q1_booking_ai_redirect', textKey: null, en: 'Follow an AI recommendation to another platform or supplier channel to purchase', zh: 'AI 助手推荐后，跳转至其他平台或供应商渠道购买' },
  { key: 'q1_booking_ai_direct', textKey: null, en: 'Complete the booking directly through an AI assistant', zh: '直接通过 AI 助手完成预订' },
  { key: 'q1_booking_search_maps', textKey: null, en: 'Search engines and maps', zh: '搜索引擎及地图' },
  { key: 'q1_booking_ecommerce', textKey: null, en: 'E-commerce platforms', zh: '电商平台' },
  { key: 'q1_booking_ota', textKey: null, en: 'Online travel agencies (OTAs)', zh: '在线旅游平台（OTA）' },
  { key: 'q1_booking_supplier_website', textKey: null, en: 'Supplier websites (e.g. airline or hotel websites)', zh: '供应商官网（如航空公司、酒店官网）' },
  { key: 'q1_booking_other', textKey: 'q1_booking_other_text', en: 'Other', zh: '其他' },
] as const

export const Q2_TASKS = [
  { key: 'q2_info_search', en: 'Finding and comparing travel information across channels', zh: '搜集及比较不同渠道的旅行信息' },
  { key: 'q2_transport_coordination', en: 'Coordinating transport and itinerary arrangements', zh: '协调不同交通方式及行程安排' },
  { key: 'q2_travel_companions', en: 'Balancing the needs of travel companions', zh: '兼顾同行者的不同需求' },
  { key: 'q2_service_benefits', en: 'Understanding service benefits and their conditions', zh: '了解酒店及其他服务的权益与适用条件' },
  { key: 'q2_total_cost_estimation', en: 'Estimating total trip costs, including additional expenses', zh: '估算旅行的完整费用，包括额外支出' },
  { key: 'q2_budget_satisfaction', en: 'Planning a satisfactory trip within a fixed budget', zh: '在既定预算内安排满意的旅行方案' },
] as const

export const LIKERT_LABELS = [
  { score: 1, en: 'Very easy', zh: '非常容易' },
  { score: 2, en: 'Easy', zh: '较容易' },
  { score: 3, en: 'Neutral', zh: '一般' },
  { score: 4, en: 'Difficult', zh: '较困难' },
  { score: 5, en: 'Very difficult', zh: '非常困难' },
] as const

export const Q3_OPTIONS = [
  { key: 'q3_option_a', letter: 'A', en: 'Spent a lot of time researching and comparing travel information', zh: '花费大量时间搜集和比较旅行信息' },
  { key: 'q3_option_b', letter: 'B', en: 'Found a more suitable option only after making a booking', zh: '预订后才发现更适合自己的其他选择' },
  { key: 'q3_option_c', letter: 'C', en: 'Discovered additional hotel services or benefits only after check-in', zh: '入住后才发现酒店提供的额外服务或权益' },
  { key: 'q3_option_d', letter: 'D', en: 'Incurred extra costs due to poor travel arrangements', zh: '因行程安排不合理而产生额外支出' },
  { key: 'q3_option_e', letter: 'E', en: 'Gave up some services or experiences to stay within budget', zh: '为了控制预算而放弃部分服务或体验' },
  { key: 'q3_option_f', letter: 'F', en: 'Spent more than the original travel budget', zh: '实际旅行支出超出原定预算' },
  { key: 'q3_option_g', letter: 'G', en: 'None of the above', zh: '以上情况均未遇到' },
] as const

export const Q4_OPTIONS = [
  { key: 'q4_option_a', choice: 'A', en: 'Actively search for information or contact the hotel before booking', zh: '预订前主动查询或咨询酒店' },
  { key: 'q4_option_b', choice: 'B', en: 'Mainly rely on the information shown on the booking page', zh: '主要查看预订页面展示的信息，不额外查询' },
  { key: 'q4_option_c', choice: 'C', en: 'Usually check the details after booking', zh: '通常在预订后才进一步了解' },
  { key: 'q4_option_d', choice: 'D', en: 'Rarely or never pay attention to additional services', zh: '很少或从不关注额外服务' },
] as const

// 仪表盘 Q1 对照图使用固定渠道顺序。预订侧 AI 合并历史字段与新问卷拆分字段，不改写原始答卷。
export const DASHBOARD_Q1_CHANNELS = [
  {
    key: 'social_media',
    en: 'Social media',
    zh: '社交媒体',
    planningKey: 'q1_planning_social_media',
    bookingKeys: ['q1_booking_social_media'],
  },
  {
    key: 'ai_assistant',
    en: 'AI assistant',
    zh: 'AI 助手',
    planningKey: 'q1_planning_ai_assistant',
    bookingKeys: ['q1_booking_ai_assistant', 'q1_booking_ai_redirect', 'q1_booking_ai_direct'],
  },
  {
    key: 'search_maps',
    en: 'Search engines and maps',
    zh: '搜索引擎及地图',
    planningKey: 'q1_planning_search_maps',
    bookingKeys: ['q1_booking_search_maps'],
  },
  {
    key: 'ecommerce',
    en: 'E-commerce platforms',
    zh: '电商平台',
    planningKey: 'q1_planning_ecommerce',
    bookingKeys: ['q1_booking_ecommerce'],
  },
  {
    key: 'ota',
    en: 'Online travel agencies',
    zh: '在线旅游平台',
    planningKey: 'q1_planning_ota',
    bookingKeys: ['q1_booking_ota'],
  },
  {
    key: 'supplier_website',
    en: 'Supplier websites',
    zh: '供应商官网',
    planningKey: 'q1_planning_supplier_website',
    bookingKeys: ['q1_booking_supplier_website'],
  },
  {
    key: 'other',
    en: 'Other',
    zh: '其他',
    planningKey: 'q1_planning_other',
    bookingKeys: ['q1_booking_other'],
  },
] as const

export const DASHBOARD_Q1_BOOKING_DETAIL = [
  { key: 'q1_booking_ai_assistant', en: 'AI assistant (historical combined field)', zh: 'AI 助手（历史合并字段）' },
  { key: 'q1_booking_ai_redirect', en: 'Follow an AI recommendation to purchase elsewhere', zh: '跟随 AI 推荐跳转购买' },
  { key: 'q1_booking_ai_direct', en: 'Complete the booking directly through an AI assistant', zh: '直接通过 AI 助手完成预订' },
] as const

// 与 Survey_Respondent_Matrix.xlsx 的列名、说明行保持一致。
export const EXCEL_MATRIX_COLUMNS = [
  { field: 'Respondent_ID', label: 'Field_Label', kind: 'id' },
  { field: 'Q1_Planning_Social_Media', label: 'Q1 Planning: Social media', kind: 'bit', key: 'q1_planning_social_media' },
  { field: 'Q1_Planning_AI_Assistant', label: 'Q1 Planning: AI assistant', kind: 'bit', key: 'q1_planning_ai_assistant' },
  { field: 'Q1_Planning_Search_Maps', label: 'Q1 Planning: Search engines and maps', kind: 'bit', key: 'q1_planning_search_maps' },
  { field: 'Q1_Planning_Ecommerce', label: 'Q1 Planning: E-commerce platforms', kind: 'bit', key: 'q1_planning_ecommerce' },
  { field: 'Q1_Planning_OTA', label: 'Q1 Planning: Online travel agencies', kind: 'bit', key: 'q1_planning_ota' },
  { field: 'Q1_Planning_Supplier_Website', label: 'Q1 Planning: Supplier websites', kind: 'bit', key: 'q1_planning_supplier_website' },
  { field: 'Q1_Planning_Other', label: 'Q1 Planning: Other', kind: 'bit', key: 'q1_planning_other' },
  { field: 'Q1_Booking_Social_Media', label: 'Q1 Booking: Social media', kind: 'bit', key: 'q1_booking_social_media' },
  { field: 'Q1_Booking_AI_Assistant', label: 'Q1 Booking: AI assistant', kind: 'booking_ai' },
  { field: 'Q1_Booking_Search_Maps', label: 'Q1 Booking: Search engines and maps', kind: 'bit', key: 'q1_booking_search_maps' },
  { field: 'Q1_Booking_Ecommerce', label: 'Q1 Booking: E-commerce platforms', kind: 'bit', key: 'q1_booking_ecommerce' },
  { field: 'Q1_Booking_OTA', label: 'Q1 Booking: Online travel agencies', kind: 'bit', key: 'q1_booking_ota' },
  { field: 'Q1_Booking_Supplier_Website', label: 'Q1 Booking: Supplier websites', kind: 'bit', key: 'q1_booking_supplier_website' },
  { field: 'Q1_Booking_Other', label: 'Q1 Booking: Other', kind: 'bit', key: 'q1_booking_other' },
  { field: 'Q2_Info_Search', label: 'Q2: Finding and comparing information', kind: 'score', key: 'q2_info_search' },
  { field: 'Q2_Transport_Coordination', label: 'Q2: Coordinating transport and itinerary', kind: 'score', key: 'q2_transport_coordination' },
  { field: 'Q2_Travel_Companions', label: 'Q2: Considering travel companions', kind: 'score', key: 'q2_travel_companions' },
  { field: 'Q2_Service_Benefits', label: 'Q2: Understanding service benefits', kind: 'score', key: 'q2_service_benefits' },
  { field: 'Q2_Total_Cost_Estimation', label: 'Q2: Estimating total costs', kind: 'score', key: 'q2_total_cost_estimation' },
  { field: 'Q2_Budget_Satisfaction', label: 'Q2: Planning a satisfactory trip within budget', kind: 'score', key: 'q2_budget_satisfaction' },
  { field: 'Q3_Option_A', label: 'Q3: Spent time researching and comparing', kind: 'bit', key: 'q3_option_a' },
  { field: 'Q3_Option_B', label: 'Q3: Found a more suitable option after booking', kind: 'bit', key: 'q3_option_b' },
  { field: 'Q3_Option_C', label: 'Q3: Discovered benefits only after check-in', kind: 'bit', key: 'q3_option_c' },
  { field: 'Q3_Option_D', label: 'Q3: Extra costs due to poor arrangements', kind: 'bit', key: 'q3_option_d' },
  { field: 'Q3_Option_E', label: 'Q3: Gave up services due to budget', kind: 'bit', key: 'q3_option_e' },
  { field: 'Q3_Option_F', label: 'Q3: Exceeded original budget', kind: 'bit', key: 'q3_option_f' },
  { field: 'Q3_Option_G', label: 'Q3: None of the above', kind: 'bit', key: 'q3_option_g' },
  { field: 'Q4_Option_A', label: 'Q4: Actively searched or contacted hotel before booking', kind: 'bit', key: 'q4_option_a' },
  { field: 'Q4_Option_B', label: 'Q4: Mainly relied on booking-page information', kind: 'bit', key: 'q4_option_b' },
  { field: 'Q4_Option_C', label: 'Q4: Usually checked details after booking', kind: 'bit', key: 'q4_option_c' },
  { field: 'Q4_Option_D', label: 'Q4: Rarely or never checked additional services', kind: 'bit', key: 'q4_option_d' },
] as const

export function formatExcelBit(value: boolean | null | undefined): string {
  if (value === true) return '1'
  if (value === false) return '0'
  return ''
}

export function excelBookingAiSelected(row: {
  source?: string
  q1_booking_ai_assistant: boolean | null
  q1_booking_ai_redirect: boolean | null
  q1_booking_ai_direct: boolean | null
}): boolean | null {
  if (row.q1_booking_ai_assistant === true) return true
  if (row.source !== 'historical' && (row.q1_booking_ai_redirect === true || row.q1_booking_ai_direct === true)) {
    return true
  }
  if (row.q1_booking_ai_assistant === false) return false
  if (row.source !== 'historical' && row.q1_booking_ai_redirect === false && row.q1_booking_ai_direct === false) {
    return false
  }
  return row.q1_booking_ai_assistant
}

export function emptyDraft(): import('./types').SurveyDraft {
  return {
    locale: 'bilingual',
    q1_planning_social_media: false,
    q1_planning_ai_assistant: false,
    q1_planning_search_maps: false,
    q1_planning_ecommerce: false,
    q1_planning_ota: false,
    q1_planning_supplier_website: false,
    q1_planning_other: false,
    q1_planning_other_text: '',
    q1_booking_social_media: false,
    q1_booking_ai_assistant: false,
    q1_booking_ai_redirect: false,
    q1_booking_ai_direct: false,
    q1_booking_search_maps: false,
    q1_booking_ecommerce: false,
    q1_booking_ota: false,
    q1_booking_supplier_website: false,
    q1_booking_other: false,
    q1_booking_other_text: '',
    q2_info_search: null,
    q2_transport_coordination: null,
    q2_travel_companions: null,
    q2_service_benefits: null,
    q2_total_cost_estimation: null,
    q2_budget_satisfaction: null,
    q3_option_a: false,
    q3_option_b: false,
    q3_option_c: false,
    q3_option_d: false,
    q3_option_e: false,
    q3_option_f: false,
    q3_option_g: false,
    q4_choice: null,
    q4_option_a: false,
    q4_option_b: false,
    q4_option_c: false,
    q4_option_d: false,
  }
}
