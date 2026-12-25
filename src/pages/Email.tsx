import { useState, useEffect, useRef } from 'react'
import { Plus, Send, Settings, Clock, Trash2, Edit2, X, Check, ChevronDown, AlertCircle, Wifi, WifiOff, Eye, Users } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'

const API = 'http://localhost:3002'

interface Template { id: string; name: string; subject: string; body: string; variables: string[]; created_at: string }
interface LogEntry  { id: string; campaign: string; template_name: string; total: number; sent: number; failed: number; sent_at: string }

const DEFAULT_TEMPLATES: Omit<Template, 'id' | 'created_at' | 'variables'>[] = [
  {
    name: 'Chào hỏi Lead mới',
    subject: 'Xin chào {{name}} — Chúng tôi muốn kết nối!',
    body: `<p>Xin chào <strong>{{name}}</strong>,</p><p>Tôi là {{sender}} từ <strong>{{company_sender}}</strong>. Tôi rất muốn chia sẻ về cách chúng tôi có thể hỗ trợ <strong>{{company}}</strong>.</p><p>Bạn có thể dành 15 phút để trao đổi không?</p><p>Trân trọng,<br>{{sender}}</p>`,
  },
  {
    name: 'Follow-up sau cuộc gặp',
    subject: 'Follow-up — Cuộc gặp hôm nay với {{name}}',
    body: `<p>Chào {{name}},</p><p>Cảm ơn bạn đã dành thời gian gặp gỡ. Tôi muốn tóm tắt lại những điểm chính chúng ta đã thảo luận.</p><p>Bước tiếp theo của chúng ta là: <strong>{{next_step}}</strong></p><p>Vui lòng liên hệ nếu có bất kỳ câu hỏi nào!</p><p>Trân trọng,<br>{{sender}}</p>`,
  },
  {
    name: 'Đề xuất giải pháp',
    subject: 'Đề xuất dành riêng cho {{company}}',
    body: `<p>Chào <strong>{{name}}</strong>,</p><p>Dựa trên nhu cầu của <strong>{{company}}</strong>, tôi xin gửi đề xuất phù hợp nhất cho bạn.</p><p>Tôi sẽ liên hệ lại trong 2 ngày tới. Nếu có câu hỏi, hãy reply email này.</p><p>Trân trọng,<br>{{sender}}</p>`,
  },
]

type Tab = 'send' | 'templates' | 'history' | 'settings'

export default function Email() {
  const { leads, contacts } = useCRMStore()
  const [tab, setTab]           = useState<Tab>('send')
  const [connected, setConnected] = useState<boolean | null>(null)

  // Templates
  const [templates, setTemplates] = useState<Template[]>([])
  const [editTpl, setEditTpl]     = useState<Partial<Template> | null>(null)

  // Send
  const [selTemplate, setSelTemplate] = useState('')
  const [campaign, setCampaign]       = useState('')
  const [subject, setSubject]         = useState('')
  const [body, setBody]               = useState('')
  const [preview, setPreview]         = useState(false)
  const [recipientSrc, setRecipientSrc] = useState<'leads' | 'contacts'>('leads')
  const [selRecipients, setSelRecipients] = useState<Set<string>>(new Set())
  const [sending, setSending]         = useState(false)
  const [progress, setProgress]       = useState({ done: 0, total: 0 })
  const [sendResult, setSendResult]   = useState<{ sent: number; failed: number } | null>(null)

  // Logs
  const [logs, setLogs] = useState<LogEntry[]>([])

  // Settings
  const [smtp, setSmtp] = useState({ host: 'smtp.gmail.com', port: '587', secure: false, user: '', pass: '', from_name: 'CRM Pro', from_email: '' })
  const [smtpMsg, setSmtpMsg] = useState('')

  useEffect(() => { checkHealth() }, [])
  useEffect(() => { if (connected) { loadTemplates(); loadLogs() } }, [connected])

  async function checkHealth() {
    try {
      const r = await fetch(`${API}/api/health`, { signal: AbortSignal.timeout(2000) })
      setConnected(r.ok)
    } catch { setConnected(false) }
  }

  async function loadTemplates() {
    try {
      const r = await fetch(`${API}/api/templates`)
      setTemplates(await r.json())
    } catch { /* offline */ }
  }

  async function loadLogs() {
    try {
      const r = await fetch(`${API}/api/logs`)
      setLogs(await r.json())
    } catch { /* offline */ }
  }

  async function loadSmtp() {
    try {
      const r = await fetch(`${API}/api/smtp`)
      const d = await r.json()
      setSmtp((s) => ({ ...s, ...d }))
    } catch { /* offline */ }
  }

  // ── Template CRUD ─────────────────────────────────────────────────────────

  async function saveTpl() {
    if (!editTpl?.name || !editTpl?.subject || !editTpl?.body) return
    const r = await fetch(`${API}/api/templates`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(editTpl),
    })
    const t = await r.json() as Template
    setTemplates((ts) => { const idx = ts.findIndex((x) => x.id === t.id); return idx >= 0 ? ts.map((x) => x.id === t.id ? t : x) : [t, ...ts] })
    setEditTpl(null)
  }

  async function deleteTpl(id: string) {
    await fetch(`${API}/api/templates/${id}`, { method: 'DELETE' })
    setTemplates((ts) => ts.filter((t) => t.id !== id))
  }

  function applyTemplate(id: string) {
    const t = templates.find((x) => x.id === id)
    if (!t) return
    setSelTemplate(id)
    setSubject(t.subject)
    setBody(t.body)
  }

  // ── Bulk send ─────────────────────────────────────────────────────────────

  const allRecipients = recipientSrc === 'leads'
    ? leads.filter((l) => l.email).map((l) => ({ id: l.id, name: l.name, email: l.email, company: l.company ?? '' }))
    : contacts.filter((c) => c.email).map((c) => ({ id: c.id, name: c.name, email: c.email, company: c.company ?? '' }))

  const toggleRecipient = (id: string) => setSelRecipients((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })
  const toggleAll = () => setSelRecipients(selRecipients.size === allRecipients.length ? new Set() : new Set(allRecipients.map((r) => r.id)))

  async function handleSend() {
    if (!subject || !body || selRecipients.size === 0) return
    setSending(true)
    setSendResult(null)
    setProgress({ done: 0, total: selRecipients.size })

    const recipients = allRecipients.filter((r) => selRecipients.has(r.id))

    const r = await fetch(`${API}/api/send`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ campaign, template_id: selTemplate, subject, body, recipients }),
    })

    const reader = r.body!.getReader()
    const dec = new TextDecoder()
    let buf = ''

    while (true) {
      const { done, value } = await reader.read()
      if (done) break
      buf += dec.decode(value)
      const lines = buf.split('\n')
      buf = lines.pop() ?? ''
      for (const line of lines) {
        if (!line.startsWith('data: ')) continue
        try {
          const ev = JSON.parse(line.slice(6)) as Record<string, unknown>
          if (ev.type === 'progress') setProgress({ done: ev.done as number, total: ev.total as number })
          if (ev.type === 'done') { setSendResult({ sent: ev.sent as number, failed: ev.failed as number }); loadLogs() }
        } catch { /* skip malformed */ }
      }
    }
    setSending(false)
  }

  // ── Settings ──────────────────────────────────────────────────────────────

  async function saveSmtp() {
    await fetch(`${API}/api/smtp`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(smtp) })
    setSmtpMsg('Đã lưu!')
    setTimeout(() => setSmtpMsg(''), 2000)
  }

  async function testSmtp() {
    setSmtpMsg('Đang kiểm tra...')
    const r = await fetch(`${API}/api/smtp/test`, { method: 'POST' })
    const d = await r.json() as { success?: boolean; error?: string; msg?: string }
    setSmtpMsg(d.success ? '✅ ' + d.msg : '❌ ' + d.error)
  }

  // Preview sample
  const previewHtml = body
    .replace(/\{\{name\}\}/g, 'Nguyễn Văn A')
    .replace(/\{\{company\}\}/g, 'Công ty ABC')
    .replace(/\{\{email\}\}/g, 'example@email.com')
    .replace(/\{\{sender\}\}/g, smtp.from_name || 'CRM Pro')
    .replace(/\{\{company_sender\}\}/g, 'Your Company')

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  const TABS: { key: Tab; label: string }[] = [
    { key: 'send',      label: 'Gửi hàng loạt' },
    { key: 'templates', label: 'Templates' },
    { key: 'history',   label: 'Lịch sử' },
    { key: 'settings',  label: 'Cài đặt SMTP' },
  ]

  return (
    <div className="p-3 md:p-6 fade-in">

      {/* Header + server status */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-extrabold text-gray-800">Email Marketing</h2>
          <span className={`flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full ${connected ? 'bg-emerald-50 text-emerald-600' : 'bg-red-50 text-red-500'}`}>
            {connected ? <Wifi size={12} /> : <WifiOff size={12} />}
            {connected === null ? 'Đang kiểm tra...' : connected ? 'Server online' : 'Server offline'}
          </span>
        </div>
        {!connected && (
          <p className="text-xs text-gray-400">Chạy: <code className="bg-gray-100 px-1.5 py-0.5 rounded">cd crm-email-server && npm run dev</code></p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex border-b border-gray-200 mb-5 overflow-x-auto">
        {TABS.map((t) => (
          <button key={t.key} onClick={() => { setTab(t.key); if (t.key === 'settings') loadSmtp() }}
            className={`px-4 py-2.5 text-sm font-bold whitespace-nowrap border-b-2 transition-colors ${tab === t.key ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
            {t.label}
          </button>
        ))}
      </div>

      {/* ── Tab: Send ───────────────────────────────────────────────────────── */}
      {tab === 'send' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">

          {/* Left: Compose */}
          <div className="space-y-4">
            <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm space-y-3">
              <h3 className="font-bold text-gray-800">Soạn email</h3>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Tên chiến dịch</label>
                <input value={campaign} onChange={(e) => setCampaign(e.target.value)} placeholder="VD: Campaign tháng 1/2026" className={inp} />
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Dùng template có sẵn</label>
                <select value={selTemplate} onChange={(e) => applyTemplate(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  <option value="">— Soạn mới —</option>
                  {templates.map((t) => <option key={t.id} value={t.id}>{t.name}</option>)}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Subject *</label>
                <input value={subject} onChange={(e) => setSubject(e.target.value)} placeholder="Tiêu đề email (hỗ trợ {{name}}, {{company}})" className={inp} />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="text-xs font-bold text-gray-500">Nội dung (HTML) *</label>
                  <button onClick={() => setPreview(!preview)}
                    className="flex items-center gap-1 text-xs text-blue-500 hover:text-blue-700 font-bold">
                    <Eye size={13} />{preview ? 'Chỉnh sửa' : 'Xem trước'}
                  </button>
                </div>
                {preview ? (
                  <div className="border border-gray-200 rounded-xl p-4 min-h-48 text-sm prose max-w-none bg-gray-50/50"
                    dangerouslySetInnerHTML={{ __html: previewHtml }} />
                ) : (
                  <textarea value={body} onChange={(e) => setBody(e.target.value)} rows={8}
                    placeholder="<p>Xin chào {{name}},</p><p>Nội dung email...</p>"
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100 font-mono resize-none" />
                )}
                <p className="text-xs text-gray-300 mt-1">Biến: {'{{name}}'} {'{{company}}'} {'{{email}}'} {'{{sender}}'}</p>
              </div>

              {/* Send progress */}
              {sending && (
                <div className="bg-blue-50 rounded-xl p-4">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-bold text-blue-700">Đang gửi...</span>
                    <span className="text-sm text-blue-600">{progress.done}/{progress.total}</span>
                  </div>
                  <div className="bg-blue-200 rounded-full h-2">
                    <div className="h-2 rounded-full bg-blue-500 transition-all" style={{ width: `${progress.total ? (progress.done / progress.total) * 100 : 0}%` }} />
                  </div>
                </div>
              )}

              {sendResult && (
                <div className={`rounded-xl p-4 flex items-center gap-3 ${sendResult.failed === 0 ? 'bg-emerald-50' : 'bg-orange-50'}`}>
                  <Check size={18} className={sendResult.failed === 0 ? 'text-emerald-600' : 'text-orange-500'} />
                  <div>
                    <p className="text-sm font-bold text-gray-800">Gửi hoàn tất</p>
                    <p className="text-xs text-gray-500">{sendResult.sent} thành công · {sendResult.failed} thất bại</p>
                  </div>
                </div>
              )}

              <button onClick={handleSend} disabled={sending || !subject || !body || selRecipients.size === 0 || !connected}
                className="w-full flex items-center justify-center gap-2 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm shadow-blue-200">
                <Send size={16} />
                {sending ? 'Đang gửi...' : `Gửi cho ${selRecipients.size} người`}
              </button>
            </div>
          </div>

          {/* Right: Recipients */}
          <div className="bg-white rounded-2xl p-5 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
              <h3 className="font-bold text-gray-800">Chọn người nhận</h3>
              <div className="flex border border-gray-200 rounded-xl overflow-hidden text-xs font-bold">
                <button onClick={() => setRecipientSrc('leads')} className={`px-3 py-1.5 transition-colors ${recipientSrc === 'leads' ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>Leads</button>
                <button onClick={() => setRecipientSrc('contacts')} className={`px-3 py-1.5 transition-colors ${recipientSrc === 'contacts' ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>Contacts</button>
              </div>
            </div>

            <div className="flex items-center justify-between mb-3">
              <button onClick={toggleAll} className="flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-700">
                <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${selRecipients.size === allRecipients.length && allRecipients.length > 0 ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                  {selRecipients.size === allRecipients.length && allRecipients.length > 0 && <Check size={10} className="text-white" strokeWidth={3} />}
                </div>
                {selRecipients.size === allRecipients.length && allRecipients.length > 0 ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
              </button>
              <span className="text-xs text-gray-400">{selRecipients.size}/{allRecipients.length} đã chọn</span>
            </div>

            <div className="overflow-y-auto max-h-96 divide-y divide-gray-50 -mx-1">
              {allRecipients.length === 0 ? (
                <div className="text-center py-10 text-gray-300">
                  <Users size={28} className="mx-auto mb-2" />
                  <p className="text-sm">Không có {recipientSrc === 'leads' ? 'lead' : 'contact'} nào có email</p>
                </div>
              ) : allRecipients.map((r) => {
                const sel = selRecipients.has(r.id)
                return (
                  <div key={r.id} onClick={() => toggleRecipient(r.id)}
                    className={`flex items-center gap-3 px-1 py-2.5 cursor-pointer rounded-xl transition-colors hover:bg-blue-50/40 ${sel ? 'bg-blue-50/60' : ''}`}>
                    <div className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center ${sel ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                      {sel && <Check size={10} className="text-white" strokeWidth={3} />}
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{r.name}</p>
                      <p className="text-xs text-gray-400 truncate">{r.email}</p>
                    </div>
                    {r.company && <p className="text-xs text-gray-400 truncate max-w-24 flex-shrink-0">{r.company}</p>}
                  </div>
                )
              })}
            </div>
          </div>
        </div>
      )}

      {/* ── Tab: Templates ──────────────────────────────────────────────────── */}
      {tab === 'templates' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between flex-wrap gap-3">
            <p className="text-sm text-gray-500">{templates.length} template · biến: {'{{name}}'} {'{{company}}'} {'{{email}}'} {'{{sender}}'}</p>
            <div className="flex gap-2 flex-wrap">
              <button onClick={() => {
                DEFAULT_TEMPLATES.forEach((t) => setEditTpl({ ...t, id: String(Date.now() + Math.random()), created_at: new Date().toISOString() }))
              }}
                className="px-4 py-2 text-sm font-bold border border-gray-200 rounded-xl text-gray-600 hover:bg-gray-50">
                Import mẫu có sẵn
              </button>
              <button onClick={() => setEditTpl({ name: '', subject: '', body: '' })}
                className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
                <Plus size={16} />Tạo template
              </button>
            </div>
          </div>

          {templates.length === 0 && (
            <div className="bg-white rounded-2xl border border-gray-100 p-12 text-center shadow-sm">
              <p className="text-gray-300 font-medium mb-3">Chưa có template nào</p>
              <button onClick={() => setEditTpl({ name: '', subject: '', body: '' })}
                className="text-sm font-bold text-blue-500 hover:underline">Tạo template đầu tiên →</button>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {templates.map((t) => (
              <div key={t.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 group">
                <div className="flex items-start justify-between gap-2 mb-3">
                  <div className="min-w-0">
                    <p className="font-bold text-gray-800 truncate">{t.name}</p>
                    <p className="text-xs text-gray-400 truncate mt-0.5">{t.subject}</p>
                  </div>
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                    <button onClick={() => setEditTpl(t)} className="p-1.5 rounded-lg hover:bg-blue-50 text-gray-300 hover:text-blue-600"><Edit2 size={14} /></button>
                    <button onClick={() => deleteTpl(t.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500"><Trash2 size={14} /></button>
                  </div>
                </div>
                <div className="text-xs text-gray-400 line-clamp-3 bg-gray-50 rounded-lg p-2.5" dangerouslySetInnerHTML={{ __html: t.body }} />
                {t.variables.length > 0 && (
                  <div className="flex flex-wrap gap-1 mt-3">
                    {t.variables.map((v) => <span key={v} className="text-xs bg-blue-50 text-blue-500 px-2 py-0.5 rounded-full font-mono">{`{{${v}}}`}</span>)}
                  </div>
                )}
                <button onClick={() => { setTab('send'); applyTemplate(t.id) }}
                  className="mt-3 w-full py-1.5 text-xs font-bold border border-blue-200 text-blue-500 rounded-lg hover:bg-blue-50 transition-colors">
                  Dùng template này →
                </button>
              </div>
            ))}
          </div>

          {/* Import mẫu có sẵn */}
          {templates.length === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {DEFAULT_TEMPLATES.map((t, i) => (
                <div key={i} className="bg-white rounded-2xl border border-dashed border-gray-200 p-5 group cursor-pointer hover:border-blue-300 hover:bg-blue-50/20 transition-colors"
                  onClick={async () => {
                    const tpl = { ...t, id: String(Date.now() + i), created_at: new Date().toISOString() }
                    const r = await fetch(`${API}/api/templates`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(tpl) })
                    const saved = await r.json() as Template
                    setTemplates((ts) => [saved, ...ts])
                  }}>
                  <p className="font-bold text-gray-700 mb-1">{t.name}</p>
                  <p className="text-xs text-gray-400 mb-2 truncate">{t.subject}</p>
                  <p className="text-xs text-blue-500 font-bold group-hover:underline">+ Thêm template này</p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Tab: History ────────────────────────────────────────────────────── */}
      {tab === 'history' && (
        <div className="bg-white rounded-2xl border border-gray-100 shadow-sm overflow-hidden">
          {logs.length === 0 ? (
            <div className="text-center py-16 text-gray-300">
              <Clock size={32} className="mx-auto mb-3" />
              <p className="font-medium">Chưa có lịch sử gửi email</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-gray-100 bg-gray-50/70">
                  {['Chiến dịch','Template','Tổng','Thành công','Thất bại','Thời gian'].map((h, i) => (
                    <th key={i} className="text-left text-xs font-bold text-gray-400 px-4 py-3 uppercase tracking-wider whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-50">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-gray-50/70 transition-colors">
                    <td className="px-4 py-3 font-bold text-gray-800">{l.campaign}</td>
                    <td className="px-4 py-3 text-gray-500">{l.template_name}</td>
                    <td className="px-4 py-3 font-bold text-gray-700">{l.total}</td>
                    <td className="px-4 py-3 font-bold text-emerald-600">{l.sent}</td>
                    <td className="px-4 py-3 font-bold text-red-400">{l.failed}</td>
                    <td className="px-4 py-3 text-gray-400 text-xs whitespace-nowrap">{new Date(l.sent_at).toLocaleString('vi-VN')}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* ── Tab: Settings ───────────────────────────────────────────────────── */}
      {tab === 'settings' && (
        <div className="max-w-lg space-y-4">
          <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 space-y-3">
            <h3 className="font-bold text-gray-800">Cấu hình SMTP</h3>
            <div className="bg-blue-50 rounded-xl p-3 text-xs text-blue-700">
              <strong>Gmail:</strong> Bật 2FA → Tạo "App Password" tại myaccount.google.com/apppasswords → dùng thay cho mật khẩu thường.
            </div>
            {[
              ['SMTP Host', 'host', 'smtp.gmail.com'],
              ['SMTP Port', 'port', '587'],
              ['Email đăng nhập', 'user', 'your@gmail.com'],
              ['Mật khẩu / App Password', 'pass', '••••••••'],
              ['Tên người gửi', 'from_name', 'CRM Pro'],
              ['Email gửi', 'from_email', 'your@gmail.com'],
            ].map(([label, key, placeholder]) => (
              <div key={key}>
                <label className="block text-xs font-bold text-gray-500 mb-1">{label}</label>
                <input
                  type={key === 'pass' ? 'password' : 'text'}
                  value={(smtp as Record<string, string>)[key] ?? ''}
                  placeholder={placeholder}
                  onChange={(e) => setSmtp((s) => ({ ...s, [key]: e.target.value }))}
                  className={inp}
                />
              </div>
            ))}
            <div className="flex gap-3 pt-2 flex-wrap">
              <button onClick={testSmtp} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 min-w-28">Test kết nối</button>
              <button onClick={saveSmtp} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 min-w-28">Lưu cài đặt</button>
            </div>
            {smtpMsg && <p className="text-sm font-medium text-center text-gray-600">{smtpMsg}</p>}
          </div>
        </div>
      )}

      {/* Template editor modal */}
      {editTpl !== null && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-2xl fade-in max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
              <h3 className="font-extrabold text-gray-800">{editTpl.id ? 'Chỉnh sửa Template' : 'Tạo Template mới'}</h3>
              <button onClick={() => setEditTpl(null)} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
            </div>
            <div className="p-5 overflow-y-auto space-y-3 flex-1">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Tên template *</label>
                <input value={editTpl.name ?? ''} onChange={(e) => setEditTpl((t) => ({ ...t, name: e.target.value }))} className={inp} placeholder="VD: Chào hỏi Lead mới" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Subject *</label>
                <input value={editTpl.subject ?? ''} onChange={(e) => setEditTpl((t) => ({ ...t, subject: e.target.value }))} className={inp} placeholder="Tiêu đề email — dùng {{name}}, {{company}}" />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Nội dung HTML *</label>
                <textarea value={editTpl.body ?? ''} onChange={(e) => setEditTpl((t) => ({ ...t, body: e.target.value }))} rows={10}
                  placeholder="<p>Xin chào {{name}},</p>..."
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 font-mono resize-none" />
                <p className="text-xs text-gray-300 mt-1">Biến: {'{{name}}'} {'{{company}}'} {'{{email}}'} {'{{sender}}'} {'{{phone}}'}</p>
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5 flex-shrink-0">
              <button onClick={() => setEditTpl(null)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={saveTpl} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">{editTpl.id ? 'Lưu thay đổi' : 'Tạo template'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
