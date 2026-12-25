import { useState, useMemo } from 'react'
import { Search, Plus, Edit2, Trash2, Users, X } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency } from '../lib/utils'
import type { Lead } from '../types'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import GoogleContactsModal from '../components/GoogleContactsModal'
import LinkedInModal from '../components/LinkedInModal'

const SL: Record<string, string> = { new:'Mới', contacted:'Đã liên hệ', qualified:'Tiềm năng', lost:'Mất' }
const SRC_ICON: Record<string, string> = { Website:'🌐', Referral:'🤝', LinkedIn:'💼', 'Cold Call':'📞', Facebook:'📘', Event:'🎪', 'Google Contacts':'📒' }
const SOURCES = ['Website','Referral','LinkedIn','Cold Call','Facebook','Event']
const BLANK = { name:'', company:'', email:'', phone:'', source:'Website', status:'new' as Lead['status'], value:'', assignee:'' }

export default function Leads() {
  const { leads, addLead, updateLead, deleteLead, notify } = useCRMStore()
  const [search, setSearch]      = useState('')
  const [filter, setFilter]      = useState('all')
  const [showAdd, setShowAdd]    = useState(false)
  const [editing, setEditing]    = useState<Lead | null>(null)
  const [showGoogle, setShowGoogle]       = useState(false)
  const [showLinkedIn, setShowLinkedIn]   = useState(false)
  const [form, setForm]          = useState(BLANK)

  const filtered = useMemo(() => leads.filter((l) => {
    const q = search.toLowerCase()
    return (!q || l.name.toLowerCase().includes(q) || (l.company||'').toLowerCase().includes(q))
      && (filter === 'all' || l.status === filter)
  }), [leads, search, filter])

  const upgrade = (lead: Lead) => {
    const next: Record<string, Lead['status']> = { new:'contacted', contacted:'qualified' }
    if (!next[lead.status]) return
    updateLead(lead.id, { status: next[lead.status] })
    notify(`${lead.name} → ${SL[next[lead.status]]}!`)
  }

  const openAdd = () => { setForm(BLANK); setShowAdd(true) }

  const openEdit = (l: Lead) => {
    setEditing(l)
    setForm({ name: l.name, company: l.company ?? '', email: l.email, phone: l.phone ?? '', source: l.source, status: l.status, value: String(l.value), assignee: l.assignee ?? '' })
  }

  const closeModal = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.name.trim()) return
    const data = { ...form, value: parseInt(form.value) || 0 }
    if (editing) {
      updateLead(editing.id, data)
      notify('Cập nhật lead thành công!')
    } else {
      addLead({ ...data, id: String(Date.now()), created_at: new Date().toISOString() })
      notify('Thêm lead thành công!')
    }
    closeModal()
  }

  const handleDelete = (l: Lead) => {
    deleteLead(l.id)
    notify(`Đã xóa ${l.name}.`, 'info')
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm lead..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm w-52 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
          </div>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {(['all','new','contacted','qualified','lost'] as const).map((v) => (
              <button key={v} onClick={() => setFilter(v)} className={`px-3 py-2 text-xs font-bold transition-colors ${filter === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {v === 'all' ? 'Tất cả' : SL[v]}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {/* LinkedIn Import */}
          <button onClick={() => setShowLinkedIn(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="#0A66C2" xmlns="http://www.w3.org/2000/svg">
              <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
            </svg>
            <span className="hidden sm:inline">LinkedIn</span>
          </button>

          <button onClick={() => setShowGoogle(true)}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-200 text-gray-700 rounded-xl text-sm font-bold hover:bg-gray-50 hover:border-gray-300 transition-all shadow-sm">
            <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <span className="hidden sm:inline">Google Contacts</span>
            <span className="sm:hidden">Google</span>
          </button>
          <button onClick={openAdd} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
            <Plus size={16} />
            <span className="hidden sm:inline">Thêm Lead</span>
            <span className="sm:hidden">Thêm</span>
          </button>
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {(['new','contacted','qualified','lost'] as const).map((s) => (
          <div key={s} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs text-gray-500 font-semibold">{SL[s]}</span>
              <Badge status={s} label={String(leads.filter((l) => l.status === s).length)} />
            </div>
            <p className="text-base font-extrabold text-gray-800">{formatCurrency(leads.filter((l) => l.status === s).reduce((acc, l) => acc + l.value, 0))}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70">
              {['Lead','Công ty','Nguồn','Giá trị','Phụ trách','Trạng thái',''].map((h, i) => (
                <th key={i} className="text-left text-xs font-bold text-gray-400 px-4 py-3 uppercase tracking-wider">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((l) => (
              <tr key={l.id} className="hover:bg-blue-50/30 transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={l.name} id={l.id} size={34} />
                    <div>
                      <p className="text-sm font-bold text-gray-800">{l.name}</p>
                      <p className="text-xs text-gray-400">{l.email}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600 font-medium">{l.company}</td>
                <td className="px-4 py-3 text-sm">{SRC_ICON[l.source] ?? '•'} {l.source}</td>
                <td className="px-4 py-3 text-sm font-extrabold text-gray-800">{formatCurrency(l.value)}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-2">
                    <Avatar name={l.assignee ?? '?'} id={l.id + '100'} size={22} />
                    <span className="text-xs text-gray-600 font-medium">{l.assignee}</span>
                  </div>
                </td>
                <td className="px-4 py-3"><Badge status={l.status} label={SL[l.status]} /></td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                    {l.status !== 'qualified' && l.status !== 'lost' && (
                      <button onClick={() => upgrade(l)} className="text-xs px-2.5 py-1.5 bg-violet-50 text-violet-600 rounded-lg hover:bg-violet-100 font-bold whitespace-nowrap">
                        Nâng cấp →
                      </button>
                    )}
                    <button onClick={() => openEdit(l)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-300"><Edit2 size={14} /></button>
                    <button onClick={() => handleDelete(l)} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center py-16">
                <div className="flex flex-col items-center gap-3 text-gray-300">
                  <Users size={40} />
                  <p className="font-medium">Không có lead nào</p>
                </div>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add / Edit Modal */}
      {(showAdd || editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-800 text-lg">{editing ? 'Chỉnh sửa Lead' : 'Thêm Lead mới'}</h3>
              <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              {([['name','Họ tên *'],['company','Công ty'],['email','Email'],['phone','Điện thoại'],['assignee','Phụ trách'],['value','Giá trị (đ)']] as [keyof typeof form, string][]).map(([k, l]) => (
                <div key={k}>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{l}</label>
                  <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className={inp} />
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Nguồn</label>
                <select value={form.source} onChange={(e) => setForm({ ...form, source: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {SOURCES.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Trạng thái</label>
                <select value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value as Lead['status'] })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {Object.entries(SL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={closeModal} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">
                {editing ? 'Lưu thay đổi' : 'Thêm Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showLinkedIn && (
        <LinkedInModal
          onClose={() => setShowLinkedIn(false)}
          onImport={(imported) => {
            imported.forEach((c) => addLead(c))
            setShowLinkedIn(false)
            notify(`Đã import ${imported.length} lead từ LinkedIn!`)
          }}
        />
      )}

      {showGoogle && (
        <GoogleContactsModal
          onClose={() => setShowGoogle(false)}
          onImport={(imported) => {
            imported.forEach((c) => addLead(c))
            setShowGoogle(false)
            notify(`Đã import ${imported.length} lead từ Google Contacts!`)
          }}
        />
      )}
    </div>
  )
}
