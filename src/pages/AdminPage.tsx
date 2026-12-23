import { useCallback, useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import { getCurrentRole, signInWithEmail, signOut } from '../lib/auth'
import { deleteAdminResponse, fetchAuditRecords, fetchResponses, saveAdminResponse } from '../lib/responses'
import {
  BOOKING_CHANNELS,
  EXCEL_MATRIX_COLUMNS,
  PLANNING_CHANNELS,
  Q2_TASKS,
  Q3_OPTIONS,
  Q4_OPTIONS,
  emptyDraft,
  excelBookingAiSelected,
  formatExcelBit,
} from '../lib/surveySchema'
import { isSupabaseConfigured } from '../lib/supabase'
import type { AuditRecord, ResponseSource, ResponseStatus, SurveyDraft, SurveyResponse } from '../lib/types'
import { collectQualityFlags, validateSurvey } from '../lib/validation'

type EditorState = SurveyDraft & { id?: string }

function toEditor(row?: SurveyResponse): EditorState {
  if (!row) {
    return { ...emptyDraft(), source: 'admin', status: 'submitted', is_test: false, is_locked: false, respondent_id: '' }
  }
  return { ...row }
}

function matrixCell(row: SurveyResponse, column: (typeof EXCEL_MATRIX_COLUMNS)[number]): string {
  if (column.kind === 'id') return row.respondent_id
  if (column.kind === 'booking_ai') return formatExcelBit(excelBookingAiSelected(row))
  if (column.kind === 'score') {
    const value = row[column.key]
    return value === null || value === undefined ? '' : String(value)
  }
  return formatExcelBit(row[column.key])
}

export default function AdminPage() {
  const [password, setPassword] = useState('')
  const [authError, setAuthError] = useState('')
  const [ready, setReady] = useState(false)
  const [rows, setRows] = useState<SurveyResponse[]>([])
  const [audit, setAudit] = useState<AuditRecord[]>([])
  const [query, setQuery] = useState('')
  const [sourceFilter, setSourceFilter] = useState<'all' | ResponseSource>('all')
  const [statusFilter, setStatusFilter] = useState<'all' | ResponseStatus>('all')
  const [qualityOnly, setQualityOnly] = useState(false)
  const [editor, setEditor] = useState<EditorState | null>(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const editorRef = useRef<HTMLElement | null>(null)

  const loadAll = useCallback(async () => {
    const [responseRows, auditRows] = await Promise.all([fetchResponses(), fetchAuditRecords()])
    setRows(responseRows)
    setAudit(auditRows)
  }, [])

  useEffect(() => {
    if (!isSupabaseConfigured) return
    void getCurrentRole()
      .then(async (role) => {
        if (role === 'admin') {
          setReady(true)
          await loadAll()
        }
      })
      .catch(() => undefined)
  }, [loadAll])

  const filtered = useMemo(() => {
    return rows.filter((row) => {
      if (sourceFilter !== 'all' && row.source !== sourceFilter) return false
      if (statusFilter !== 'all' && row.status !== statusFilter) return false
      if (qualityOnly && collectQualityFlags(row).length === 0 && (row.quality_flags ?? []).length === 0) return false
      if (query && !row.respondent_id.toLowerCase().includes(query.toLowerCase())) return false
      return true
    })
  }, [qualityOnly, query, rows, sourceFilter, statusFilter])

  const editorKey = editor ? (editor.id ?? 'new') : null

  useEffect(() => {
    if (!editorKey) return
    editorRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }, [editorKey])

  function openEditor(row?: SurveyResponse) {
    setMessage('')
    setError('')
    setEditor(toEditor(row))
  }

  async function onLogin(event: FormEvent) {
    event.preventDefault()
    setAuthError('')
    try {
      await signInWithEmail(import.meta.env.VITE_ADMIN_EMAIL, password)
      const role = await getCurrentRole()
      if (role !== 'admin') {
        await signOut()
        throw new Error('This account is not an administrator.')
      }
      setReady(true)
      await loadAll()
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : '登录失败')
    }
  }

  async function onSave(event: FormEvent) {
    event.preventDefault()
    if (!editor) return
    const issues = validateSurvey(editor, { requireComplete: editor.source !== 'historical' })
    if (issues.length > 0) {
      setError(issues.map((item) => item.messageZh).join(' '))
      return
    }
    if (editor.is_locked && editor.id) {
      const confirmed = window.confirm('该历史答卷已锁定。确认仍要保存这次修改吗？系统会保留审计记录。')
      if (!confirmed) return
    }
    try {
      await saveAdminResponse(editor)
      setEditor(null)
      setMessage('答卷已保存。')
      setError('')
      await loadAll()
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败')
    }
  }

  async function onDelete(row: SurveyResponse) {
    const confirmed = window.confirm(`确认删除答卷 ${row.respondent_id}？此操作会写入审计记录。`)
    if (!confirmed) return
    try {
      await deleteAdminResponse(row.id)
      setMessage(`已删除 ${row.respondent_id}`)
      await loadAll()
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败')
    }
  }

  if (!ready) {
    return (
      <section className="panel gate-panel">
        <p className="eyebrow">Admin</p>
        <h1>Admin sign in</h1>
        <p className="text-zh">管理员登录</p>
        <form onSubmit={onLogin} className="gate-form">
          <input
            type="password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            placeholder="Admin password"
            autoComplete="current-password"
          />
          <button type="submit" className="primary-btn">
            Sign in
          </button>
        </form>
        {authError && <p className="alert">{authError}</p>}
      </section>
    )
  }

  return (
    <div className="admin-page">
      <section className="hero-card dashboard-hero">
        <div>
          <p className="eyebrow">Response management</p>
          <h1>答卷管理后台</h1>
          <p>可查看、筛选、新增、编辑和删除答卷。主表按 Excel 答卷矩阵展示，历史记录保留来源标记，修改会写入审计日志。</p>
        </div>
        <button
          type="button"
          className="ghost-btn"
          onClick={() => {
            void signOut().then(() => setReady(false))
          }}
        >
          退出登录
        </button>
      </section>

      {message && <div className="notice">{message}</div>}
      {error && <div className="alert">{error}</div>}

      <section className="panel">
        <div className="toolbar">
          <input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="按 Respondent ID 筛选" />
          <select value={sourceFilter} onChange={(event) => setSourceFilter(event.target.value as 'all' | ResponseSource)}>
            <option value="all">全部来源</option>
            <option value="historical">historical</option>
            <option value="online">online</option>
            <option value="admin">admin</option>
          </select>
          <select value={statusFilter} onChange={(event) => setStatusFilter(event.target.value as 'all' | ResponseStatus)}>
            <option value="all">全部状态</option>
            <option value="submitted">submitted</option>
            <option value="invalid">invalid</option>
            <option value="archived">archived</option>
          </select>
          <label className="inline-check">
            <input type="checkbox" checked={qualityOnly} onChange={(event) => setQualityOnly(event.target.checked)} />
            仅看质量问题
          </label>
          <button type="button" className="primary-btn" onClick={() => openEditor()}>
            新增答卷
          </button>
        </div>
      </section>

      {editor && (
        <section className="panel admin-editor-panel" ref={editorRef}>
          <h2>{editor.id ? `编辑 ${editor.respondent_id}` : '新增答卷'}</h2>
          <form className="admin-editor" onSubmit={onSave}>
            <div className="editor-grid">
              <label>
                Respondent ID
                <input
                  value={editor.respondent_id ?? ''}
                  onChange={(event) => setEditor({ ...editor, respondent_id: event.target.value })}
                  placeholder="留空则自动生成"
                />
              </label>
              <label>
                来源
                <select
                  value={editor.source ?? 'admin'}
                  onChange={(event) => setEditor({ ...editor, source: event.target.value as ResponseSource })}
                >
                  <option value="admin">admin</option>
                  <option value="online">online</option>
                  <option value="historical">historical</option>
                </select>
              </label>
              <label>
                状态
                <select
                  value={editor.status ?? 'submitted'}
                  onChange={(event) => setEditor({ ...editor, status: event.target.value as ResponseStatus })}
                >
                  <option value="submitted">submitted</option>
                  <option value="invalid">invalid</option>
                  <option value="archived">archived</option>
                </select>
              </label>
              <label className="inline-check">
                <input
                  type="checkbox"
                  checked={Boolean(editor.is_test)}
                  onChange={(event) => setEditor({ ...editor, is_test: event.target.checked })}
                />
                测试数据
              </label>
              <label className="inline-check">
                <input
                  type="checkbox"
                  checked={Boolean(editor.is_locked)}
                  onChange={(event) => setEditor({ ...editor, is_locked: event.target.checked })}
                />
                锁定
              </label>
            </div>

            <h3>Q1 Planning</h3>
            <div className="choice-list compact">
              {PLANNING_CHANNELS.map((item) => (
                <label key={item.key} className="choice">
                  <input
                    type="checkbox"
                    checked={Boolean(editor[item.key])}
                    onChange={(event) => setEditor({ ...editor, [item.key]: event.target.checked })}
                  />
                  <span>{item.zh}</span>
                </label>
              ))}
            </div>
            <input
              className="text-input"
              value={editor.q1_planning_other_text ?? ''}
              onChange={(event) => setEditor({ ...editor, q1_planning_other_text: event.target.value })}
              placeholder="规划其他说明"
            />

            <h3>Q1 Booking</h3>
            <label className="choice">
              <input
                type="checkbox"
                checked={Boolean(editor.q1_booking_ai_assistant)}
                onChange={(event) => setEditor({ ...editor, q1_booking_ai_assistant: event.target.checked })}
              />
              <span>历史字段：AI assistant（仅用于保留原始矩阵，不拆分）</span>
            </label>
            <div className="choice-list compact">
              {BOOKING_CHANNELS.map((item) => (
                <label key={item.key} className="choice">
                  <input
                    type="checkbox"
                    checked={Boolean(editor[item.key])}
                    onChange={(event) => setEditor({ ...editor, [item.key]: event.target.checked })}
                  />
                  <span>{item.zh}</span>
                </label>
              ))}
            </div>
            <input
              className="text-input"
              value={editor.q1_booking_other_text ?? ''}
              onChange={(event) => setEditor({ ...editor, q1_booking_other_text: event.target.value })}
              placeholder="预订其他说明"
            />

            <h3>Q2</h3>
            <div className="editor-grid">
              {Q2_TASKS.map((task) => (
                <label key={task.key}>
                  {task.zh}
                  <select
                    value={editor[task.key] ?? ''}
                    onChange={(event) =>
                      setEditor({ ...editor, [task.key]: event.target.value ? Number(event.target.value) : null })
                    }
                  >
                    <option value="">未作答</option>
                    {[1, 2, 3, 4, 5].map((score) => (
                      <option key={score} value={score}>
                        {score}
                      </option>
                    ))}
                  </select>
                </label>
              ))}
            </div>

            <h3>Q3</h3>
            <div className="choice-list compact">
              {Q3_OPTIONS.map((item) => (
                <label key={item.key} className="choice">
                  <input
                    type="checkbox"
                    checked={Boolean(editor[item.key])}
                    onChange={(event) => setEditor({ ...editor, [item.key]: event.target.checked })}
                  />
                  <span>
                    {item.letter}. {item.zh}
                  </span>
                </label>
              ))}
            </div>

            <h3>Q4</h3>
            <div className="choice-list compact">
              {Q4_OPTIONS.map((item) => (
                <label key={item.key} className="choice">
                  <input
                    type="checkbox"
                    checked={Boolean(editor[item.key])}
                    onChange={(event) => {
                      const next = { ...editor, [item.key]: event.target.checked }
                      const selected = Q4_OPTIONS.filter((option) => next[option.key]).map((option) => option.choice)
                      next.q4_choice = selected.length === 1 ? selected[0] : null
                      setEditor(next)
                    }}
                  />
                  <span>{item.zh}</span>
                </label>
              ))}
            </div>

            <div className="submit-row">
              <button type="submit" className="primary-btn">
                保存
              </button>
              <button type="button" className="ghost-btn" onClick={() => setEditor(null)}>
                取消
              </button>
            </div>
          </form>
        </section>
      )}

      <section className="panel">
        <div className="panel-head">
          <div>
            <h2>答卷矩阵</h2>
            <p>列名与取值方式对齐 Survey_Respondent_Matrix.xlsx：多选为 1/0，Q2 为 1–5 分。点击编辑后会在上方打开该行答卷。</p>
          </div>
        </div>
        <div className="table-wrap matrix-wrap">
          <table className="admin-table matrix-table">
            <thead>
              <tr>
                {EXCEL_MATRIX_COLUMNS.map((column) => (
                  <th key={column.field}>{column.field}</th>
                ))}
                <th>来源</th>
                <th>状态</th>
                <th>质量标记</th>
                <th>操作</th>
              </tr>
              <tr className="matrix-label-row">
                {EXCEL_MATRIX_COLUMNS.map((column) => (
                  <th key={`${column.field}-label`}>{column.label}</th>
                ))}
                <th>Source</th>
                <th>Status</th>
                <th>Quality flags</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((row) => (
                <tr key={row.id} className={editor?.id === row.id ? 'is-editing' : undefined}>
                  {EXCEL_MATRIX_COLUMNS.map((column) => (
                    <td key={`${row.id}-${column.field}`}>{matrixCell(row, column)}</td>
                  ))}
                  <td>{row.source}</td>
                  <td>{row.status}</td>
                  <td>{(row.quality_flags ?? []).join(', ') || '—'}</td>
                  <td className="row-actions">
                    <button type="button" onClick={() => openEditor(row)}>
                      编辑
                    </button>
                    <button type="button" onClick={() => void onDelete(row)}>
                      删除
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="panel">
        <h2>修改审计记录</h2>
        <div className="table-wrap">
          <table className="admin-table">
            <thead>
              <tr>
                <th>时间</th>
                <th>动作</th>
                <th>Respondent ID</th>
                <th>操作者</th>
              </tr>
            </thead>
            <tbody>
              {audit.map((item) => (
                <tr key={item.id}>
                  <td>{new Date(item.acted_at).toLocaleString()}</td>
                  <td>{item.action}</td>
                  <td>{item.respondent_id}</td>
                  <td>{item.actor_id ?? 'anonymous / system'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  )
}
