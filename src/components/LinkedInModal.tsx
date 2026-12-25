import { useState, useEffect, useRef } from 'react'
import { X, Check, Search, Upload, RefreshCw, LogOut, Users, AlertCircle } from 'lucide-react'
import type { Lead } from '../types'
import Avatar from './ui/Avatar'

interface Props {
  onClose: () => void
  onImport: (leads: Lead[]) => void
}

const API = 'http://localhost:3001'

interface LILead {
  id: string
  name: string
  email: string
  phone: string
  company: string
  source: string
  status: string
  value: number
  assignee: string
  created_at: string
  _headline?: string
}

type Step = 'check' | 'connect' | 'loading' | 'list' | 'csv' | 'error'

export default function LinkedInModal({ onClose, onImport }: Props) {
  const [step, setStep]       = useState<Step>('check')
  const [profile, setProfile] = useState<{ firstName: string; lastName: string; email?: string; headline?: string } | null>(null)
  const [leads, setLeads]     = useState<LILead[]>([])
  const [total, setTotal]     = useState(0)
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [search, setSearch]   = useState('')
  const [error, setError]     = useState('')
  const [posting, setPosting] = useState(false)
  const fileRef = useRef<HTMLInputElement>(null)

  useEffect(() => { checkStatus() }, [])

  async function checkStatus() {
    setStep('check')
    try {
      const r = await fetch(`${API}/api/status`, { signal: AbortSignal.timeout(3000) })
      const d = await r.json() as { authenticated: boolean; profile: typeof profile }
      if (d.authenticated && d.profile) {
        setProfile(d.profile)
        loadConnections()
      } else {
        setStep('connect')
      }
    } catch {
      setStep('connect')
    }
  }

  async function loadConnections() {
    setStep('loading')
    try {
      const r = await fetch(`${API}/api/connections?count=50`)
      const d = await r.json() as { leads: LILead[]; total: number; error?: string }
      if (d.error) { setError(d.error); setStep('error'); return }
      setLeads(d.leads)
      setTotal(d.total)
      setStep('list')
    } catch {
      setError('Không kết nối được đến LinkedIn MCP server tại localhost:3001.\n\nChạy: cd crm-linkedin-mcp && npm run dev')
      setStep('error')
    }
  }

  async function handleConnect() {
    window.open(`${API}/auth`, '_blank', 'width=600,height=700')
    setStep('loading')
    // Poll for auth completion
    let tries = 0
    const poll = setInterval(async () => {
      tries++
      if (tries > 30) { clearInterval(poll); setStep('connect'); return }
      try {
        const r = await fetch(`${API}/api/status`)
        const d = await r.json() as { authenticated: boolean; profile: typeof profile }
        if (d.authenticated) {
          clearInterval(poll)
          setProfile(d.profile)
          loadConnections()
        }
      } catch { /* keep polling */ }
    }, 2000)
  }

  async function handleLogout() {
    await fetch(`${API}/api/logout`, { method: 'POST' }).catch(() => {})
    setProfile(null)
    setLeads([])
    setStep('connect')
  }

  // CSV import — parse LinkedIn connections CSV export
  function handleCSV(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const text = ev.target?.result as string
      const lines = text.split('\n').filter(Boolean)
      // LinkedIn CSV: First Name,Last Name,Email Address,Company,Position,Connected On
      const headerIdx = lines.findIndex((l) => l.includes('First Name'))
      if (headerIdx === -1) { setError('File CSV không đúng định dạng LinkedIn. Vui lòng export từ LinkedIn Settings → Data Privacy → Get a copy of your data.'); setStep('error'); return }
      const rows = lines.slice(headerIdx + 1)
      const parsed: LILead[] = rows
        .map((row) => {
          const cols = row.split(',').map((c) => c.replace(/^"|"$/g, '').trim())
          const [firstName = '', lastName = '', email = '', company = '', position = ''] = cols
          if (!firstName && !lastName) return null
          return {
            id: `csv-${Date.now()}-${Math.random().toString(36).slice(2)}`,
            name: `${firstName} ${lastName}`.trim(),
            email,
            phone: '',
            company,
            source: 'LinkedIn',
            status: 'new',
            value: 0,
            assignee: '',
            created_at: new Date().toISOString(),
            _headline: position,
          }
        })
        .filter(Boolean) as LILead[]
      setLeads(parsed)
      setTotal(parsed.length)
      setStep('list')
    }
    reader.readAsText(file)
  }

  const toggle = (id: string) => setSelected((s) => { const n = new Set(s); n.has(id) ? n.delete(id) : n.add(id); return n })

  const filtered = leads.filter((l) => {
    const q = search.toLowerCase()
    return !q || l.name.toLowerCase().includes(q) || (l.company ?? '').toLowerCase().includes(q) || (l._headline ?? '').toLowerCase().includes(q)
  })

  const toggleAll = () => setSelected(selected.size === filtered.length ? new Set() : new Set(filtered.map((l) => l.id)))

  const handleImport = () => {
    const toImport = leads
      .filter((l) => selected.has(l.id))
      .map((l) => ({ ...l, status: 'new' as Lead['status'] }))
    onImport(toImport)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="#0A66C2" xmlns="http://www.w3.org/2000/svg">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            <h3 className="font-extrabold text-gray-800">LinkedIn Import</h3>
          </div>
          <div className="flex items-center gap-2">
            {profile && (
              <button onClick={handleLogout} className="flex items-center gap-1 text-xs text-gray-400 hover:text-red-500 transition-colors">
                <LogOut size={13} />Đăng xuất
              </button>
            )}
            <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
          </div>
        </div>

        {/* Loading */}
        {(step === 'check' || step === 'loading') && (
          <div className="py-16 flex flex-col items-center gap-3 text-gray-400">
            <RefreshCw size={28} className="animate-spin text-blue-500" />
            <p className="text-sm font-medium">{step === 'check' ? 'Đang kiểm tra kết nối...' : 'Đang tải dữ liệu LinkedIn...'}</p>
          </div>
        )}

        {/* Not connected */}
        {step === 'connect' && (
          <div className="px-8 py-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
              <Users size={28} className="text-[#0A66C2]" />
            </div>
            <h4 className="text-lg font-extrabold text-gray-800 mb-1.5">Kết nối LinkedIn</h4>
            <p className="text-sm text-gray-400 mb-6 max-w-xs">Đăng nhập để import kết nối, hoặc upload file CSV export từ LinkedIn.</p>

            <button onClick={handleConnect}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-[#0A66C2] text-white rounded-xl text-sm font-bold hover:bg-[#004182] transition-all shadow-sm mb-3">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="white" xmlns="http://www.w3.org/2000/svg">
                <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
              </svg>
              Đăng nhập với LinkedIn
            </button>

            <div className="flex items-center gap-3 w-full mb-3">
              <div className="flex-1 h-px bg-gray-200" />
              <span className="text-xs text-gray-400">hoặc</span>
              <div className="flex-1 h-px bg-gray-200" />
            </div>

            <button onClick={() => fileRef.current?.click()}
              className="w-full flex items-center justify-center gap-2 py-2.5 bg-white border border-gray-200 rounded-xl text-sm font-bold text-gray-600 hover:bg-gray-50 transition-all">
              <Upload size={16} />Upload file CSV từ LinkedIn
            </button>
            <input ref={fileRef} type="file" accept=".csv" className="hidden" onChange={handleCSV} />

            <p className="text-xs text-gray-300 mt-4">Export CSV: LinkedIn → Cài đặt → Quyền riêng tư dữ liệu → Lấy bản sao dữ liệu</p>
          </div>
        )}

        {/* Error */}
        {step === 'error' && (
          <div className="px-8 py-10 flex flex-col items-center text-center">
            <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center mb-4">
              <AlertCircle size={28} className="text-red-400" />
            </div>
            <p className="text-sm text-red-500 font-bold mb-2">Lỗi kết nối</p>
            <p className="text-xs text-gray-400 whitespace-pre-line mb-5">{error}</p>
            <div className="flex gap-3 w-full">
              <button onClick={() => setStep('connect')} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Dùng CSV</button>
              <button onClick={checkStatus} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">Thử lại</button>
            </div>
          </div>
        )}

        {/* Contacts list */}
        {step === 'list' && (
          <>
            {profile && (
              <div className="px-4 pt-3 pb-2 bg-blue-50/50 border-b border-blue-100">
                <p className="text-xs text-blue-600 font-semibold">✅ {profile.firstName} {profile.lastName} · {total} kết nối</p>
              </div>
            )}
            <div className="px-4 pt-3 pb-2 border-b border-gray-100">
              <div className="relative mb-2.5">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm tên, công ty, chức danh..."
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
              </div>
              <div className="flex items-center justify-between">
                <button onClick={toggleAll} className="flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-700">
                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${selected.size === filtered.length && filtered.length > 0 ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                    {selected.size === filtered.length && filtered.length > 0 && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  {selected.size === filtered.length && filtered.length > 0 ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                </button>
                <span className="text-xs text-gray-400">{filtered.length} liên hệ · {selected.size} đã chọn</span>
              </div>
            </div>

            <div className="overflow-y-auto max-h-72 divide-y divide-gray-50">
              {filtered.map((l) => {
                const sel = selected.has(l.id)
                return (
                  <div key={l.id} onClick={() => toggle(l.id)}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-blue-50/40 ${sel ? 'bg-blue-50/60' : ''}`}>
                    <div className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${sel ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                      {sel && <Check size={10} className="text-white" strokeWidth={3} />}
                    </div>
                    <Avatar name={l.name || '?'} id={l.id} size={34} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{l.name || '(Không tên)'}</p>
                      <p className="text-xs text-gray-400 truncate">{l._headline || l.email}</p>
                    </div>
                    {l.company && (
                      <p className="text-xs font-semibold text-gray-500 truncate max-w-24 flex-shrink-0">{l.company}</p>
                    )}
                  </div>
                )
              })}
              {filtered.length === 0 && (
                <div className="text-center py-10 text-gray-300">
                  <p className="text-sm font-medium">Không tìm thấy</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 px-4 py-4 border-t border-gray-100 bg-gray-50/50">
              <button onClick={() => { setStep('connect'); setLeads([]); setSelected(new Set()) }}
                className="px-4 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-white transition-colors">
                ← Quay lại
              </button>
              <button onClick={handleImport} disabled={selected.size === 0}
                className="flex-1 py-2.5 bg-[#0A66C2] text-white rounded-xl text-sm font-bold hover:bg-[#004182] disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm">
                Import {selected.size > 0 ? `${selected.size} ` : ''}Lead{selected.size !== 1 ? 's' : ''}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
