import { useMemo, useState, type FormEvent } from 'react'
import { isSupabaseConfigured } from '../lib/supabase'
import { submitPublicSurvey } from '../lib/responses'
import {
  BOOKING_CHANNELS,
  LIKERT_LABELS,
  PLANNING_CHANNELS,
  Q2_TASKS,
  Q3_OPTIONS,
  Q4_OPTIONS,
  emptyDraft,
} from '../lib/surveySchema'
import type { SurveyDraft } from '../lib/types'
import { applyQ4Choice, validateSurvey } from '../lib/validation'

function Bilingual({ en, zh }: { en: string; zh: string }) {
  return (
    <span className="bilingual">
      <span className="text-en">{en}</span>
      <small className="text-zh">{zh}</small>
    </span>
  )
}

export default function SurveyPage() {
  const [draft, setDraft] = useState<SurveyDraft>(emptyDraft())
  const [errors, setErrors] = useState<string[]>([])
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)

  const issueText = useMemo(() => errors, [errors])

  function update<K extends keyof SurveyDraft>(key: K, value: SurveyDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }))
  }

  function toggleQ3(key: (typeof Q3_OPTIONS)[number]['key']) {
    setDraft((current) => {
      const next = { ...current, [key]: !current[key] }
      if (key === 'q3_option_g' && next.q3_option_g) {
        next.q3_option_a = false
        next.q3_option_b = false
        next.q3_option_c = false
        next.q3_option_d = false
        next.q3_option_e = false
        next.q3_option_f = false
      } else if (key !== 'q3_option_g' && next[key]) {
        next.q3_option_g = false
      }
      return next
    })
  }

  async function onSubmit(event: FormEvent) {
    event.preventDefault()
    const issues = validateSurvey(draft, { requireComplete: true })
    if (issues.length > 0) {
      setErrors(issues.map((item) => `${item.messageEn} / ${item.messageZh}`))
      return
    }
    if (!isSupabaseConfigured) {
      setErrors(['Survey database is not configured. / 问卷系统尚未配置数据库连接。'])
      return
    }

    setSubmitting(true)
    setErrors([])
    try {
      await submitPublicSurvey(draft)
      setSubmitted(true)
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Submission failed'
      setErrors([`Submission failed. Please try again. / 提交失败，请稍后重试。 ${message}`])
    } finally {
      setSubmitting(false)
    }
  }

  if (submitted) {
    return (
      <section className="panel success-panel">
        <p className="eyebrow">Submitted</p>
        <h1>Thank you for your participation.</h1>
        <p className="text-zh">感谢您的参与！</p>
        <p>Your anonymous response has been recorded.</p>
        <button
          type="button"
          className="primary-btn"
          onClick={() => {
            setDraft(emptyDraft())
            setSubmitted(false)
          }}
        >
          Submit another response
        </button>
      </section>
    )
  }

  return (
    <form className="survey-page" onSubmit={onSubmit} noValidate>
      <section className="hero-card">
        <p className="eyebrow">Anonymous global survey</p>
        <h1>Travel Planning & Booking Survey</h1>
        <p className="text-zh">旅行规划与预订调查问卷</p>
        <p>
          This survey is anonymous. Please complete Q1–Q4 based on your usual travel behaviour.
          <small className="text-zh">本问卷匿名填写，不收集姓名、邮箱或电话。请按实际情况完成 Q1–Q4。</small>
        </p>
      </section>

      {issueText.length > 0 && (
        <div className="alert" role="alert">
          {issueText.map((item) => (
            <p key={item}>{item}</p>
          ))}
        </div>
      )}

      <section className="panel">
        <h2>Q1. Which channels do you usually use for travel planning and booking?</h2>
        <p className="text-zh">您通常通过哪些渠道进行旅行规划及完成预订？</p>
        <p className="hint">
          Answer both parts. Select all that apply.
          <small className="text-zh">请分别回答以下两部分，可多选。</small>
        </p>

        <h3>A. Planning channels</h3>
        <p className="text-zh">旅行规划渠道</p>
        <div className="choice-list">
          {PLANNING_CHANNELS.map((item) => (
            <label key={item.key} className="choice">
              <input
                type="checkbox"
                checked={Boolean(draft[item.key])}
                onChange={(event) => update(item.key, event.target.checked)}
              />
              <Bilingual en={item.en} zh={item.zh} />
            </label>
          ))}
        </div>
        {draft.q1_planning_other && (
          <input
            className="text-input"
            value={draft.q1_planning_other_text ?? ''}
            onChange={(event) => update('q1_planning_other_text', event.target.value)}
            placeholder="Please specify the other planning channel"
          />
        )}

        <h3>B. Booking and purchase channels</h3>
        <p className="text-zh">预订及购买入口</p>
        <div className="choice-list">
          {BOOKING_CHANNELS.map((item) => (
            <label key={item.key} className="choice">
              <input
                type="checkbox"
                checked={Boolean(draft[item.key])}
                onChange={(event) => update(item.key, event.target.checked)}
              />
              <Bilingual en={item.en} zh={item.zh} />
            </label>
          ))}
        </div>
        {draft.q1_booking_other && (
          <input
            className="text-input"
            value={draft.q1_booking_other_text ?? ''}
            onChange={(event) => update('q1_booking_other_text', event.target.value)}
            placeholder="Please specify the other booking channel"
          />
        )}
      </section>

      <section className="panel">
        <h2>Q2. How difficult do you find the following tasks when planning a trip independently?</h2>
        <p className="text-zh">自行规划旅行时，您认为以下事项有多困难？</p>
        <p className="hint">
          Select one rating for each task.
          <small className="text-zh">请为每项选择一个评分。</small>
        </p>
        <div className="likert-table-wrap">
          <table className="likert-table">
            <thead>
              <tr>
                <th>
                  Task
                  <small className="text-zh">规划事项</small>
                </th>
                {LIKERT_LABELS.map((item) => (
                  <th key={item.score}>
                    {item.score}
                    <small>
                      {item.en}
                      <span className="text-zh">{item.zh}</span>
                    </small>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {Q2_TASKS.map((task) => (
                <tr key={task.key}>
                  <td>
                    <Bilingual en={task.en} zh={task.zh} />
                  </td>
                  {LIKERT_LABELS.map((item) => (
                    <td key={item.score}>
                      <input
                        type="radio"
                        name={task.key}
                        checked={draft[task.key] === item.score}
                        onChange={() => update(task.key, item.score)}
                        aria-label={`${task.en}: ${item.en}`}
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>Q3. Which of the following situations have you experienced during your trips?</h2>
        <p className="text-zh">您在旅行过程中遇到过以下哪些情况？</p>
        <p className="hint">
          Select all that apply. If none apply, select G only.
          <small className="text-zh">可多选。如未遇到任何情况，请只选择 G。</small>
        </p>
        <div className="choice-list">
          {Q3_OPTIONS.map((item) => (
            <label key={item.key} className="choice">
              <input type="checkbox" checked={Boolean(draft[item.key])} onChange={() => toggleQ3(item.key)} />
              <Bilingual en={`${item.letter}. ${item.en}`} zh={item.zh} />
            </label>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>
          Q4. When booking a hotel, how do you usually find out about its additional services and the conditions for using
          them?
        </h2>
        <p className="text-zh">预订酒店时，您通常如何了解酒店提供的额外服务及其适用条件？</p>
        <p className="hint">
          Select one option that best describes your usual behaviour.
          <small className="text-zh">请选择最符合您通常行为的一项。</small>
        </p>
        <div className="choice-list">
          {Q4_OPTIONS.map((item) => (
            <label key={item.key} className="choice">
              <input
                type="radio"
                name="q4"
                checked={draft.q4_choice === item.choice}
                onChange={() => setDraft((current) => applyQ4Choice(current, item.choice))}
              />
              <Bilingual en={item.en} zh={item.zh} />
            </label>
          ))}
        </div>
      </section>

      <div className="submit-row">
        <button type="submit" className="primary-btn" disabled={submitting}>
          {submitting ? 'Submitting…' : 'Submit survey'}
        </button>
      </div>
    </form>
  )
}
