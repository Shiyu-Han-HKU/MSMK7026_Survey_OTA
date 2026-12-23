import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import { getCurrentRole, signInWithEmail, signOut } from '../lib/auth'
import { fetchResponses } from '../lib/responses'
import { computeDashboardStats, formatPercent } from '../lib/stats'
import { requireSupabase, isSupabaseConfigured } from '../lib/supabase'
import type { SurveyResponse } from '../lib/types'

const Q4_COLORS = ['#0f6e6b', '#c46b2c', '#3d5a80', '#8a8175']
const LIKERT_COLORS = ['#1f7a4d', '#7fb069', '#d9d3c5', '#e09f3e', '#c44536']

function formatTime(value: string | null): string {
  if (!value) return '—'
  return new Date(value).toLocaleString()
}

export default function DashboardPage() {
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [unlocked, setUnlocked] = useState(false)
  const [loading, setLoading] = useState(false)
  const [rows, setRows] = useState<SurveyResponse[]>([])
  const [loadError, setLoadError] = useState('')
  const [q2Sort, setQ2Sort] = useState<'original' | 'difficulty'>('original')
  const [q3Sort, setQ3Sort] = useState<'rank' | 'original'>('rank')

  const stats = useMemo(() => computeDashboardStats(rows), [rows])
  const q2Rows = useMemo(() => {
    const items = [...stats.q2]
    if (q2Sort === 'difficulty') {
      items.sort((a, b) => b.highDifficultyPercent - a.highDifficultyPercent)
    }
    return items.map((item) => ({
      name: item.label,
      veryEasy: -item.percents[0],
      easy: -item.percents[1],
      neutral: item.percents[2],
      difficult: item.percents[3],
      veryDifficult: item.percents[4],
      raw: item,
    }))
  }, [q2Sort, stats.q2])

  const q3Rows = q3Sort === 'rank' ? stats.q3 : stats.q3Original

  const loadRows = useCallback(async () => {
    setLoading(true)
    setLoadError('')
    try {
      const data = await fetchResponses()
      setRows(data)
    } catch (error) {
      setLoadError(error instanceof Error ? error.message : '无法读取答卷')
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    void getCurrentRole()
      .then((role) => {
        if (role === 'viewer' || role === 'admin') {
          setUnlocked(true)
        }
      })
      .catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!unlocked) return
    void loadRows()
    const client = requireSupabase()
    const channel = client
      .channel('dashboard-survey-responses')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'survey_responses' }, () => {
        void loadRows()
      })
      .subscribe()

    return () => {
      void client.removeChannel(channel)
    }
  }, [loadRows, unlocked])

  async function onUnlock(event: FormEvent) {
    event.preventDefault()
    setAuthError('')
    try {
      await signInWithEmail(import.meta.env.VITE_DASHBOARD_EMAIL, password)
      const role = await getCurrentRole()
      if (role !== 'viewer' && role !== 'admin') {
        await signOut()
        throw new Error('该账号没有仪表盘查看权限。')
      }
      setUnlocked(true)
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : '密码验证失败')
    }
  }

  if (!unlocked) {
    return (
      <section className="panel gate-panel">
        <p className="eyebrow">Protected dashboard</p>
        <h1>Travel Consumer Insights</h1>
        <p>Enter the dashboard password to view live survey results.</p>
        <p className="text-zh">请输入管理员设置的访问密码后查看实时调查结果。</p>
        <form onSubmit={onUnlock} className="gate-form">
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Dashboard password"
            autoComplete="current-password"
          />
          <button type="submit" className="primary-btn">
            Unlock dashboard
          </button>
        </form>
        {authError && <p className="alert">{authError}</p>}
      </section>
    )
  }

  return (
    <div className="dashboard-page">
      <section className="hero-card dashboard-hero">
        <div>
          <p className="eyebrow">Travel Planning & Booking Survey</p>
          <h1>Travel Consumer Insights</h1>
          <p>所有 KPI 与图表均由当前有效答卷动态计算，不使用写死数字。</p>
        </div>
        <div className="hero-meta">
          <div>
            <span>Valid N</span>
            <strong>{stats.n}</strong>
          </div>
          <div>
            <span>Last updated</span>
            <strong>{formatTime(stats.lastUpdated)}</strong>
          </div>
          <button
            type="button"
            className="ghost-btn"
            onClick={() => {
              void signOut().then(() => setUnlocked(false))
            }}
          >
            退出
          </button>
        </div>
      </section>

      {loadError && <div className="alert">{loadError}</div>}
      {loading && <p className="hint">正在刷新最新答卷…</p>}
      {stats.qualityIssueCount > 0 && (
        <div className="notice">
          当前有 {stats.qualityIssueCount} 份有效答卷带有数据质量标记。历史矩阵按原始字段统计，未改写个人答案。
        </div>
      )}

      <section className="kpi-grid">
        {stats.kpis.map((kpi) => (
          <article key={kpi.key} className="kpi-card">
            <p>{kpi.subtitle}</p>
            <h2>{kpi.title}</h2>
            <strong>{formatPercent(kpi.percent)}</strong>
            <span>
              {kpi.count} / {kpi.validN}
            </span>
          </article>
        ))}
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Q1 Channel Behaviour</h2>
            <p>Planning 与 Booking 分开计算。预订侧 AI 助手合并历史字段与新问卷拆分选项，原始答卷保持不变。</p>
          </div>
        </div>
        <div className="chart-box tall">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.q1} layout="vertical" margin={{ left: 24, right: 16 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" />
              <YAxis type="category" dataKey="label" width={160} />
              <Tooltip
                formatter={(value, name, item) => {
                  const payload = item.payload as (typeof stats.q1)[number]
                  const numeric = Number(value ?? 0)
                  if (name === 'Planning') {
                    return [`${numeric} (${formatPercent(payload.planningPercent)}), valid N=${payload.planningValidN}`, name]
                  }
                  return [`${numeric} (${formatPercent(payload.bookingPercent)}), valid N=${payload.bookingValidN}`, name]
                }}
              />
              <Legend />
              <Bar dataKey="planningCount" name="Planning" fill="#0f6e6b" />
              <Bar dataKey="bookingCount" name="Booking" fill="#c46b2c" />
            </BarChart>
          </ResponsiveContainer>
        </div>
        <div className="detail-grid">
          {stats.q1BookingDetail.map((item) => (
            <article key={item.key}>
              <p>{item.label}</p>
              <strong>
                {item.count} / {item.validN || '—'}
              </strong>
              <span>{item.validN ? formatPercent(item.percent) : '尚无该字段答卷'}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="split-grid">
        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Q2 Planning Difficulties</h2>
              <p>1–2 分在左侧，4–5 分在右侧，3 分居中。</p>
            </div>
            <button type="button" className="ghost-btn" onClick={() => setQ2Sort(q2Sort === 'original' ? 'difficulty' : 'original')}>
              {q2Sort === 'original' ? '按高难度比例排序' : '恢复题目顺序'}
            </button>
          </div>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={q2Rows} layout="vertical" stackOffset="sign" margin={{ left: 16, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" tickFormatter={(value) => `${Math.abs(Number(value))}%`} />
                <YAxis type="category" dataKey="name" width={150} />
                <Tooltip
                  formatter={(value, name, item) => {
                    const raw = (item.payload as { raw: (typeof stats.q2)[number] }).raw
                    return [`${Math.abs(Number(value ?? 0)).toFixed(1)}% · valid N=${raw.validN}`, String(name)]
                  }}
                />
                <Legend />
                <Bar dataKey="veryEasy" name="1 Very easy" stackId="likert" fill={LIKERT_COLORS[0]} />
                <Bar dataKey="easy" name="2 Easy" stackId="likert" fill={LIKERT_COLORS[1]} />
                <Bar dataKey="neutral" name="3 Neutral" stackId="likert" fill={LIKERT_COLORS[2]} />
                <Bar dataKey="difficult" name="4 Difficult" stackId="likert" fill={LIKERT_COLORS[3]} />
                <Bar dataKey="veryDifficult" name="5 Very difficult" stackId="likert" fill={LIKERT_COLORS[4]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>

        <article className="panel">
          <div className="panel-head">
            <div>
              <h2>Q3 Actual Travel Experiences</h2>
              <p>多选比例可以合计超过 100%。</p>
            </div>
            <button type="button" className="ghost-btn" onClick={() => setQ3Sort(q3Sort === 'rank' ? 'original' : 'rank')}>
              {q3Sort === 'rank' ? '恢复题目顺序' : '按比例排序'}
            </button>
          </div>
          <div className="chart-box tall">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={q3Rows} layout="vertical" margin={{ left: 16, right: 16 }}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis type="number" />
                <YAxis type="category" dataKey="label" width={170} />
                <Tooltip
                  formatter={(_value, _name, item) => {
                    const payload = item.payload as (typeof stats.q3)[number]
                    return [`${payload.count} / ${payload.validN} (${formatPercent(payload.percent)})`, 'Selected']
                  }}
                />
                <Bar dataKey="count" name="Count" fill="#3d5a80" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </article>
      </section>

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>Q4 Supplier Benefit Discovery</h2>
            <p>环形图展示四种信息获取行为。中心为 Q4 有效样本数。</p>
          </div>
        </div>
        <div className="q4-layout">
          <div className="chart-box">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={stats.q4} dataKey="count" nameKey="label" innerRadius={70} outerRadius={110} paddingAngle={2}>
                  {stats.q4.map((item, index) => (
                    <Cell key={item.key} fill={Q4_COLORS[index % Q4_COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(_value, _name, item) => {
                    const payload = item.payload as (typeof stats.q4)[number]
                    return [`${payload.count} / ${payload.validN} (${formatPercent(payload.percent)})`, payload.label]
                  }}
                />
                <Legend />
              </PieChart>
            </ResponsiveContainer>
            <div className="donut-center">
              <span>Q4 valid N</span>
              <strong>{stats.q4[0]?.validN ?? 0}</strong>
            </div>
          </div>
          <aside className="linkage-card">
            <h3>并列观察，不作因果推断</h3>
            <p>
              Q3 入住后才发现权益：{' '}
              {stats.linkage.q3AfterCheckin
                ? `${stats.linkage.q3AfterCheckin.count} / ${stats.linkage.q3AfterCheckin.validN} (${formatPercent(stats.linkage.q3AfterCheckin.percent)})`
                : '—'}
            </p>
            <p>
              Q4 主要依赖预订页面：{' '}
              {stats.linkage.q4BookingPage
                ? `${stats.linkage.q4BookingPage.count} / ${stats.linkage.q4BookingPage.validN} (${formatPercent(stats.linkage.q4BookingPage.percent)})`
                : '—'}
            </p>
            <p>这两项来自不同题目，只能并列查看，不能据此判断同一批受访者或因果关系。</p>
          </aside>
        </div>
      </section>
    </div>
  )
}
