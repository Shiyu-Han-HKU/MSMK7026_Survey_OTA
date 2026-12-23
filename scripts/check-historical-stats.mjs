import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'

const records = JSON.parse(readFileSync(resolve('data/historical_responses.json'), 'utf8'))

function countTrue(field) {
  return records.filter((row) => row[field] === 1).length
}

function likert(field) {
  const counts = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }
  for (const row of records) counts[row[field]] += 1
  return counts
}

const expected = {
  planning: {
    Q1_Planning_Social_Media: 30,
    Q1_Planning_AI_Assistant: 29,
    Q1_Planning_Search_Maps: 26,
    Q1_Planning_Ecommerce: 18,
    Q1_Planning_OTA: 8,
    Q1_Planning_Supplier_Website: 2,
    Q1_Planning_Other: 0,
  },
  booking: {
    Q1_Booking_Social_Media: 26,
    Q1_Booking_AI_Assistant: 25,
    Q1_Booking_Search_Maps: 1,
    Q1_Booking_Ecommerce: 29,
    Q1_Booking_OTA: 27,
    Q1_Booking_Supplier_Website: 12,
    Q1_Booking_Other: 1,
  },
  q3: {
    Q3_Option_A: 26,
    Q3_Option_B: 20,
    Q3_Option_C: 18,
    Q3_Option_D: 16,
    Q3_Option_E: 16,
    Q3_Option_F: 13,
    Q3_Option_G: 0,
  },
  q4: {
    Q4_Option_A: 8,
    Q4_Option_B: 17,
    Q4_Option_C: 3,
    Q4_Option_D: 2,
  },
}

let failed = false
function assertEqual(label, actual, expectedValue) {
  if (actual !== expectedValue) {
    failed = true
    console.error(`不一致: ${label} 实际 ${actual}，文档基准 ${expectedValue}`)
  }
}

if (records.length !== 30) {
  failed = true
  console.error(`历史答卷数量不是 30，实际 ${records.length}`)
}

for (const [field, value] of Object.entries(expected.planning)) assertEqual(field, countTrue(field), value)
for (const [field, value] of Object.entries(expected.booking)) assertEqual(field, countTrue(field), value)
for (const [field, value] of Object.entries(expected.q3)) assertEqual(field, countTrue(field), value)
for (const [field, value] of Object.entries(expected.q4)) assertEqual(field, countTrue(field), value)

const q2Expected = {
  Q2_Info_Search: { 1: 1, 2: 3, 3: 6, 4: 13, 5: 7 },
  Q2_Transport_Coordination: { 1: 1, 2: 9, 3: 1, 4: 10, 5: 9 },
  Q2_Travel_Companions: { 1: 6, 2: 12, 3: 8, 4: 3, 5: 1 },
  Q2_Service_Benefits: { 1: 1, 2: 3, 3: 9, 4: 12, 5: 5 },
  Q2_Total_Cost_Estimation: { 1: 0, 2: 2, 3: 5, 4: 10, 5: 13 },
  Q2_Budget_Satisfaction: { 1: 1, 2: 4, 3: 7, 4: 11, 5: 7 },
}

for (const [field, dist] of Object.entries(q2Expected)) {
  const actual = likert(field)
  for (const score of [1, 2, 3, 4, 5]) {
    assertEqual(`${field} score ${score}`, actual[score], dist[score])
  }
}

let q4Unanswered = 0
let q4Multiple = 0
for (const row of records) {
  const selected = ['Q4_Option_A', 'Q4_Option_B', 'Q4_Option_C', 'Q4_Option_D'].filter((field) => row[field] === 1).length
  if (selected === 0) q4Unanswered += 1
  if (selected > 1) q4Multiple += 1
  if (selected !== 1) {
    failed = true
    console.error(`Q4 不是单选: ${row.Respondent_ID} 选中 ${selected} 项`)
  }
}
assertEqual('q4_unanswered', q4Unanswered, 0)
assertEqual('q4_multiple_selected', q4Multiple, 0)

if (failed) {
  process.exit(1)
}

console.log('历史 30 份答卷汇总与 Travel_Dashboard.md 第 8 节基准一致。Q4 每位受访者恰好选择一项。')
