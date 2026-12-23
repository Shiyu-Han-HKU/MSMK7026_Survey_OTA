import {
  DASHBOARD_Q1_BOOKING_DETAIL,
  DASHBOARD_Q1_CHANNELS,
  Q2_TASKS,
  Q3_OPTIONS,
  Q4_OPTIONS,
} from './surveySchema'
import type { LikertStat, OptionStat, SurveyResponse } from './types'

export function formatPercent(value: number): string {
  return `${value.toFixed(1)}%`
}

export function validResponses(rows: SurveyResponse[]): SurveyResponse[] {
  return rows.filter((row) => row.status === 'submitted' && !row.is_test)
}

function isTrue(value: boolean | null | undefined): boolean {
  return value === true
}

function anyAnswered(row: SurveyResponse, keys: Array<keyof SurveyResponse>): boolean {
  return keys.some((key) => row[key] !== null && row[key] !== undefined)
}

function bookingSelected(row: SurveyResponse, keys: readonly string[]): boolean {
  return keys.some((key) => isTrue(row[key as keyof SurveyResponse] as boolean | null))
}

export function latestUpdateTime(rows: SurveyResponse[]): string | null {
  const stamps = rows
    .flatMap((row) => [row.updated_at, row.submitted_at, row.imported_at])
    .filter((value): value is string => Boolean(value))
    .map((value) => new Date(value).getTime())
    .filter((value) => Number.isFinite(value))
  if (stamps.length === 0) return null
  return new Date(Math.max(...stamps)).toISOString()
}

export function computeDashboardStats(rows: SurveyResponse[]) {
  const valid = validResponses(rows)
  const n = valid.length

  const planningKeys = DASHBOARD_Q1_CHANNELS.map((item) => item.planningKey)
  const bookingAnswerKeys: Array<keyof SurveyResponse> = [
    'q1_booking_social_media',
    'q1_booking_ai_assistant',
    'q1_booking_ai_redirect',
    'q1_booking_ai_direct',
    'q1_booking_search_maps',
    'q1_booking_ecommerce',
    'q1_booking_ota',
    'q1_booking_supplier_website',
    'q1_booking_other',
  ]

  const planningValid = valid.filter((row) => anyAnswered(row, planningKeys))
  const bookingValid = valid.filter((row) => anyAnswered(row, bookingAnswerKeys))

  const q1 = DASHBOARD_Q1_CHANNELS.map((channel) => {
    const planningCount = planningValid.filter((row) => isTrue(row[channel.planningKey])).length
    const bookingCount = bookingValid.filter((row) => bookingSelected(row, channel.bookingKeys)).length
    return {
      key: channel.key,
      label: channel.en,
      labelZh: channel.zh,
      planningCount,
      bookingCount,
      planningPercent: planningValid.length ? (planningCount / planningValid.length) * 100 : 0,
      bookingPercent: bookingValid.length ? (bookingCount / bookingValid.length) * 100 : 0,
      planningValidN: planningValid.length,
      bookingValidN: bookingValid.length,
    }
  })

  const q1BookingDetail = DASHBOARD_Q1_BOOKING_DETAIL.map((item) => {
    const answered = valid.filter((row) => row[item.key] !== null && row[item.key] !== undefined)
    const count = answered.filter((row) => isTrue(row[item.key])).length
    return {
      key: item.key,
      label: item.en,
      labelZh: item.zh,
      count,
      percent: answered.length ? (count / answered.length) * 100 : 0,
      validN: answered.length,
    }
  })

  const q2: LikertStat[] = Q2_TASKS.map((task) => {
    const scored = valid.filter((row) => {
      const value = row[task.key]
      return typeof value === 'number' && value >= 1 && value <= 5
    })
    const counts: [number, number, number, number, number] = [0, 0, 0, 0, 0]
    let total = 0
    for (const row of scored) {
      const value = row[task.key] as number
      counts[value - 1] += 1
      total += value
    }
    const validN = scored.length
    const percents = counts.map((count) => (validN ? (count / validN) * 100 : 0)) as LikertStat['percents']
    return {
      key: task.key,
      label: task.en,
      labelZh: task.zh,
      validN,
      counts,
      percents,
      highDifficultyPercent: validN ? ((counts[3] + counts[4]) / validN) * 100 : 0,
      lowDifficultyPercent: validN ? ((counts[0] + counts[1]) / validN) * 100 : 0,
      average: validN ? total / validN : null,
    }
  })

  const q3Keys = Q3_OPTIONS.map((item) => item.key)
  const q3Valid = valid.filter((row) => anyAnswered(row, q3Keys))
  const q3: OptionStat[] = Q3_OPTIONS.map((item) => {
    const count = q3Valid.filter((row) => isTrue(row[item.key])).length
    return {
      key: item.key,
      label: item.en,
      labelZh: item.zh,
      count,
      percent: q3Valid.length ? (count / q3Valid.length) * 100 : 0,
      validN: q3Valid.length,
    }
  })

  const q4Keys: Array<keyof SurveyResponse> = ['q4_option_a', 'q4_option_b', 'q4_option_c', 'q4_option_d']
  const q4Valid = valid.filter((row) => anyAnswered(row, q4Keys) || row.q4_choice !== null)
  const q4: OptionStat[] = Q4_OPTIONS.map((item) => {
    const count = q4Valid.filter((row) => isTrue(row[item.key]) || row.q4_choice === item.choice).length
    return {
      key: item.key,
      label: item.en,
      labelZh: item.zh,
      count,
      percent: q4Valid.length ? (count / q4Valid.length) * 100 : 0,
      validN: q4Valid.length,
    }
  })

  const planningSocial = q1.find((item) => item.key === 'social_media')
  const planningAi = q1.find((item) => item.key === 'ai_assistant')
  const q3Research = q3.find((item) => item.key === 'q3_option_a')
  const q4BookingPage = q4.find((item) => item.key === 'q4_option_b')
  const q3AfterCheckin = q3.find((item) => item.key === 'q3_option_c')

  const qualityIssueCount = valid.filter((row) => (row.quality_flags ?? []).length > 0).length

  return {
    n,
    lastUpdated: latestUpdateTime(valid),
    planningValidN: planningValid.length,
    bookingValidN: bookingValid.length,
    q1,
    q1BookingDetail,
    q2,
    q3: [...q3].sort((a, b) => b.percent - a.percent || b.count - a.count),
    q3Original: q3,
    q4,
    qualityIssueCount,
    kpis: [
      {
        key: 'planning_social',
        title: 'Planning · Social media',
        subtitle: 'Q1 Planning channel',
        percent: planningSocial?.planningPercent ?? 0,
        count: planningSocial?.planningCount ?? 0,
        validN: planningValid.length,
      },
      {
        key: 'planning_ai',
        title: 'Planning · AI assistant',
        subtitle: 'Q1 Planning channel',
        percent: planningAi?.planningPercent ?? 0,
        count: planningAi?.planningCount ?? 0,
        validN: planningValid.length,
      },
      {
        key: 'q3_research',
        title: 'Spent a lot of time researching',
        subtitle: 'Q3 travel experience',
        percent: q3Research?.percent ?? 0,
        count: q3Research?.count ?? 0,
        validN: q3Valid.length,
      },
      {
        key: 'q4_booking_page',
        title: 'Mainly relied on booking page',
        subtitle: 'Q4 supplier benefit discovery',
        percent: q4BookingPage?.percent ?? 0,
        count: q4BookingPage?.count ?? 0,
        validN: q4Valid.length,
      },
    ],
    linkage: {
      q3AfterCheckin,
      q4BookingPage,
    },
  }
}

export type DashboardStats = ReturnType<typeof computeDashboardStats>
