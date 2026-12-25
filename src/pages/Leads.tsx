import { useState, useMemo, useRef } from 'react'
import {
  Search, Plus, Edit2, Trash2, Users, X, Upload,
  Phone, Mail, ChevronDown, Filter, LayoutList,
  Star, Flame, Thermometer, Snowflake,
} from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency } from '../lib/utils'
import type { Lead } from '../types'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'
import GoogleContactsModal from '../components/GoogleContactsModal'
import LinkedInModal from '../components/LinkedInModal'

const SL: Record<string, string> = { new: 'New', contacted: 'Contacted', qualified: 'Qualified', lost: 'Lost' }
const SOURCES = ['Website', 'Referral', 'LinkedIn', 'Cold Call', 'Facebook', 'Event', 'Google Contacts', 'Other']
const RATINGS: { value: Lead['rating'], label: string, icon: JSX.Element, color: string }[] = [
  { value: 'hot',  label: 'Hot',  icon: <Flame size={12}/>,        color: 'text-red-500 bg-red-50'    },
  { value: 'warm', label: 'Warm', icon: <Thermometer size={12}/>,  color: 'text-orange-500 bg-orange-50' },
  { value: 'cold', label: 'Cold', icon: <Snowflake size={12}/>,    color: 'text-blue-500 bg-blue-50'  },
]

const BLANK_FORM = {
  name: '', company: '', email: '', phone: '', mobile: '',
  source: 'Website', status: 'new' as Lead['status'], rating: undefined as Lead['rating'],
  value: '', assignee: '', title: '', website: '',
  industry: '', city: '', country: '', description: '',
}

function RatingBadge({ rating }: { rating?: Lead['rating'] }) {
  if (!rating) return null
  const r = RATINGS.find(x => x.value === rating)
  if (!r) return null
  return (
    <span className={`inline-flex items-center gap-1 text-xs px-1.5 py-0.5 rounded-full font-semibold ${r.color}`}>
      {r.icon}{r.label}
    </span>
  )
}

function parseZohoCSV(text: string): Partial<Lead>[] {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []
  const headers = lines[0].split(',').map(h => h.replace(/^"|"$/g, '').trim())
  return lines.slice(1).map(line => {
    const cols = line.match(/(".*?"|[^,]+|(?<=,)(?=,)|(?<=,)$|^(?=,))/g) ?? line.split(',')
    const clean = cols.map(c => c.replace(/^"|"$/g, '').trim())
    const get = (key: string) => clean[headers.indexOf(key)] ?? ''
    return {
      external_id: get('Record Id') || get('record_id'),
      name:        get('Lead Name') || get('name'),
      company:     get('Company')   || get('company'),
      email:       get('Email')     || get('email'),
      phone:       get('Phone')     || get('phone'),
      source:      get('Lead Source') || get('source') || 'Other',
      assignee:    get('Lead Owner') || get('assignee'),
      status:      'new' as Lead['status'],
      value:       0,
    }
  }).filter(l => l.name && l.name.trim())
}

export default function Leads() {
  const { leads, addLead, updateLead, deleteLead, notify } = useCRMStore()
  const [search, setSearch]            = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [sourceFilter, setSourceFilter] = useState('all')
  const [showAdd, setShowAdd]          = useState(false)
  const [editing, setEditing]          = useState<Lead | null>(null)
  const [showGoogle, setShowGoogle]    = useState(false)
  const [showLinkedIn, setShowLinkedIn] = useState(false)
  const [selected, setSelected]        = useState<Set<string>>(new Set())
  const [form, setForm]                = useState(BLANK_FORM)
  const [activeTab, setActiveTab]      = useState<'basic' | 'more'>('basic')
  const csvRef = useRef<HTMLInputElement>(null)

  const filtered = useMemo(() => leads.filter(l => {
    const q = search.toLowerCase()
    const matchQ = !q || l.name.toLowerCase().includes(q)
      || (l.company ?? '').toLowerCase().includes(q)
      || l.email.toLowerCase().includes(q)
    const matchS = statusFilter === 'all' || l.status === statusFilter
    const matchSrc = sourceFilter === 'all' || l.source === sourceFilter
    return matchQ && matchS && matchSrc
  }), [leads, search, statusFilter, sourceFilter])

  const allChecked = filtered.length > 0 && filtered.every(l => selected.has(l.id))
  const toggleAll = () => {
    if (allChecked) setSelected(new Set())
    else setSelected(new Set(filtered.map(l => l.id)))
  }
  const toggleOne = (id: string) => {
    const s = new Set(selected)
    s.has(id) ? s.delete(id) : s.add(id)
    setSelected(s)
  }

  const openAdd = () => { setForm(BLANK_FORM); setActiveTab('basic'); setShowAdd(true) }
  const openEdit = (l: Lead) => {
    setEditing(l)
    setActiveTab('basic')
    setForm({
      name: l.name, company: l.company ?? '', email: l.email,
      phone: l.phone ?? '', mobile: l.mobile ?? '',
      source: l.source, status: l.status, rating: l.rating,
      value: String(l.value), assignee: l.assignee ?? '',
      title: l.title ?? '', website: l.website ?? '',
      industry: l.industry ?? '', city: l.city ?? '',
      country: l.country ?? '', description: l.description ?? '',
    })
  }
  const closeModal = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.name.trim()) return
    const data: Partial<Lead> = {
      ...form,
      value: parseInt(form.value as string) || 0,
    }
    if (editing) {
      updateLead(editing.id, data)
      notify('Lead updated!')
    } else {
      addLead({ ...data as Lead, id: String(Date.now()), created_at: new Date().toISOString() })
      notify('Lead created!')
    }
    closeModal()
  }

  const handleDelete = (l: Lead) => { deleteLead(l.id); notify(`Deleted ${l.name}.`, 'info') }

  const handleDeleteSelected = () => {
    selected.forEach(id => deleteLead(id))
    notify(`Deleted ${selected.size} leads.`, 'info')
    setSelected(new Set())
  }

  const handleCSV = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const reader = new FileReader()
    reader.onload = ev => {
      const text = ev.target?.result as string
      const parsed = parseZohoCSV(text)
      let added = 0
      parsed.forEach(l => {
        if (!leads.some(x => x.email === l.email || (l.external_id && x.external_id === l.external_id))) {
          addLead({ ...l, id: String(Date.now() + added), created_at: new Date().toISOString() } as Lead)
          added++
        }
      })
      notify(`Imported ${added} leads from CSV!`)
    }
    reader.readAsText(file)
    if (csvRef.current) csvRef.current.value = ''
  }

  const upgrade = (l: Lead) => {
    const next: Record<string, Lead['status']> = { new: 'contacted', contacted: 'qualified' }
    if (!next[l.status]) return
    updateLead(l.id, { status: next[l.status] })
    notify(`${l.name} → ${SL[next[l.status]]}!`)
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
  const sel = 'w-full px-3 py-2 border border-gray-200 rounded-lg text-sm focus:outline-none focus:border-blue-400 bg-white'

  const statusColors: Record<string, string> = {
    new: 'bg-sky-50 text-sky-600 border border-sky-200',
    contacted: 'bg-violet-50 text-violet-600 border border-violet-200',
    qualified: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    lost: 'bg-red-50 text-red-500 border border-red-200',
  }

  return (
    <div className="p-3 md:p-6 fade-in">

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {(['new','contacted','qualified','lost'] as const).map(s => {
          const count = leads.filter(l => l.status === s).length
          const val = leads.filter(l => l.status === s).reduce((a, l) => a + l.value, 0)
          return (
            <button key={s} onClick={() => setStatusFilter(s === statusFilter ? 'all' : s)}
              className={`text-left bg-white rounded-2xl p-4 border shadow-sm transition-all hover:shadow-md ${statusFilter === s ? 'border-blue-400 ring-2 ring-blue-100' : 'border-gray-100'}`}>
              <p className={`text-xs font-bold mb-1 uppercase tracking-wide ${statusFilter === s ? 'text-blue-500' : 'text-gray-400'}`}>{SL[s]}</p>
              <p className="text-2xl font-extrabold text-gray-800">{count}</p>
              {val > 0 && <p className="text-xs text-gray-400 mt-0.5">{formatCurrency(val)}</p>}
            </button>
          )
        })}
      </div>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-3 mb-4 flex-wrap">
        <div className="flex items-center gap-2 flex-wrap">
          {/* Search */}
          <div className="relative">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search leads..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-lg text-sm w-52 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"/>
          </div>

          {/* Source filter */}
          <div className="relative">
            <select value={sourceFilter} onChange={e => setSourceFilter(e.target.value)}
              className="appearance-none pl-3 pr-8 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-600 focus:outline-none focus:border-blue-400 cursor-pointer">
              <option value="all">All Sources</option>
              {SOURCES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <ChevronDown size={13} className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none"/>
          </div>

          {/* Filter pill */}
          <div className="flex border border-gray-200 rounded-lg overflow-hidden bg-white text-xs font-bold">
            {(['all','new','contacted','qualified','lost'] as const).map(v => (
              <button key={v} onClick={() => setStatusFilter(v)}
                className={`px-3 py-2 transition-colors whitespace-nowrap ${statusFilter === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {v === 'all' ? 'All' : SL[v]}
              </button>
            ))}
          </div>

          {selected.size > 0 && (
            <button onClick={handleDeleteSelected}
              className="flex items-center gap-1.5 px-3 py-2 bg-red-50 text-red-500 border border-red-200 rounded-lg text-xs font-bold hover:bg-red-100 transition-colors">
              <Trash2 size={13}/>Delete {selected.size}
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          {/* CSV import */}
          <input ref={csvRef} type="file" accept=".csv" className="hidden" onChange={handleCSV}/>
          <button onClick={() => csvRef.current?.click()}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-600 rounded-lg text-sm font-bold hover:bg-gray-50 transition-all shadow-sm">
            <Upload size={14}/>CSV
          </button>

          {/* LinkedIn */}
          <button onClick={() => setShowLinkedIn(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 shadow-sm">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="#0A66C2"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            <span className="hidden sm:inline">LinkedIn</span>
          </button>

          {/* Google */}
          <button onClick={() => setShowGoogle(true)}
            className="flex items-center gap-1.5 px-3 py-2 bg-white border border-gray-200 text-gray-700 rounded-lg text-sm font-bold hover:bg-gray-50 shadow-sm">
            <svg width="14" height="14" viewBox="0 0 24 24"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/></svg>
            <span className="hidden sm:inline">Google</span>
          </button>

          {/* Create Lead */}
          <button onClick={openAdd}
            className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-lg text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200 transition-colors">
            <Plus size={15}/>Create Lead
          </button>
        </div>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full min-w-[800px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/80">
              <th className="w-10 px-4 py-3">
                <input type="checkbox" checked={allChecked} onChange={toggleAll}
                  className="rounded border-gray-300 text-blue-500 focus:ring-blue-400 cursor-pointer"/>
              </th>
              {['Lead Name','Company','Email','Phone','Lead Source','Lead Owner','Status',''].map((h, i) => (
                <th key={i} className="text-left text-xs font-bold text-gray-400 px-3 py-3 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map(l => (
              <tr key={l.id} className={`hover:bg-blue-50/20 transition-colors group ${selected.has(l.id) ? 'bg-blue-50/40' : ''}`}>
                <td className="px-4 py-3">
                  <input type="checkbox" checked={selected.has(l.id)} onChange={() => toggleOne(l.id)}
                    className="rounded border-gray-300 text-blue-500 focus:ring-blue-400 cursor-pointer"/>
                </td>
                {/* Lead Name */}
                <td className="px-3 py-3">
                  <div className="flex items-center gap-2.5">
                    <Avatar name={l.name} id={l.id} size={30}/>
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <p className="text-sm font-semibold text-blue-600 hover:underline cursor-pointer truncate">{l.name}</p>
                        <RatingBadge rating={l.rating}/>
                      </div>
                      {l.title && <p className="text-xs text-gray-400 truncate">{l.title}</p>}
                    </div>
                  </div>
                </td>
                {/* Company */}
                <td className="px-3 py-3 text-sm text-gray-700 font-medium max-w-[140px] truncate">{l.company ?? '—'}</td>
                {/* Email */}
                <td className="px-3 py-3 text-sm text-gray-500 max-w-[180px] truncate">{l.email}</td>
                {/* Phone */}
                <td className="px-3 py-3 text-sm text-gray-500 whitespace-nowrap">{l.phone ?? l.mobile ?? '—'}</td>
                {/* Source */}
                <td className="px-3 py-3 text-sm text-gray-600">{l.source}</td>
                {/* Owner */}
                <td className="px-3 py-3">
                  {l.assignee ? (
                    <div className="flex items-center gap-1.5">
                      <Avatar name={l.assignee} id={l.id + 'o'} size={22}/>
                      <span className="text-xs text-gray-600 truncate max-w-[80px]">{l.assignee}</span>
                    </div>
                  ) : <span className="text-gray-300 text-xs">—</span>}
                </td>
                {/* Status */}
                <td className="px-3 py-3">
                  <span className={`text-xs px-2 py-0.5 rounded-full font-semibold ${statusColors[l.status]}`}>{SL[l.status]}</span>
                </td>
                {/* Actions */}
                <td className="px-3 py-3">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    {l.phone && (
                      <a href={`tel:${l.phone}`} className="p-1.5 rounded-lg hover:bg-emerald-50 hover:text-emerald-600 text-gray-300" title="Call">
                        <Phone size={13}/>
                      </a>
                    )}
                    <a href={`mailto:${l.email}`} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-500 text-gray-300" title="Email">
                      <Mail size={13}/>
                    </a>
                    {l.status !== 'qualified' && l.status !== 'lost' && (
                      <button onClick={() => upgrade(l)} title="Upgrade"
                        className="p-1.5 rounded-lg hover:bg-violet-50 hover:text-violet-600 text-gray-300">
                        <Star size={13}/>
                      </button>
                    )}
                    <button onClick={() => openEdit(l)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-300">
                      <Edit2 size={13}/>
                    </button>
                    <button onClick={() => handleDelete(l)} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300">
                      <Trash2 size={13}/>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={9} className="text-center py-16">
                <div className="flex flex-col items-center gap-3 text-gray-300">
                  <Users size={40}/>
                  <p className="font-medium text-sm">No leads found</p>
                  <button onClick={openAdd} className="mt-1 px-4 py-2 bg-blue-500 text-white text-xs font-bold rounded-lg hover:bg-blue-600">
                    Create First Lead
                  </button>
                </div>
              </td></tr>
            )}
          </tbody>
        </table>

        {/* Footer count */}
        {filtered.length > 0 && (
          <div className="px-4 py-2.5 border-t border-gray-50 flex items-center justify-between">
            <span className="text-xs text-gray-400">{filtered.length} lead{filtered.length !== 1 ? 's' : ''} {selected.size > 0 ? `· ${selected.size} selected` : ''}</span>
            <span className="text-xs text-gray-400">Total value: <strong className="text-gray-600">{formatCurrency(filtered.reduce((a, l) => a + l.value, 0))}</strong></span>
          </div>
        )}
      </div>

      {/* Add / Edit Modal */}
      {(showAdd || editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
              <h3 className="font-extrabold text-gray-800 text-lg">{editing ? 'Edit Lead' : 'Create Lead'}</h3>
              <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18}/></button>
            </div>

            {/* Tabs */}
            <div className="flex border-b border-gray-100 px-5 flex-shrink-0">
              {(['basic','more'] as const).map(t => (
                <button key={t} onClick={() => setActiveTab(t)}
                  className={`px-4 py-3 text-xs font-bold border-b-2 transition-colors -mb-px ${activeTab === t ? 'border-blue-500 text-blue-600' : 'border-transparent text-gray-400 hover:text-gray-600'}`}>
                  {t === 'basic' ? 'Basic Info' : 'More Details'}
                </button>
              ))}
            </div>

            <div className="p-5 overflow-y-auto flex-1">
              {activeTab === 'basic' ? (
                <div className="grid grid-cols-2 gap-3">
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 mb-1">Lead Name *</label>
                    <input value={form.name} onChange={e => setForm({...form, name: e.target.value})} className={inp} placeholder="Full name"/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Company</label>
                    <input value={form.company} onChange={e => setForm({...form, company: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Job Title</label>
                    <input value={form.title} onChange={e => setForm({...form, title: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Email</label>
                    <input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Phone</label>
                    <input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Mobile</label>
                    <input value={form.mobile} onChange={e => setForm({...form, mobile: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Lead Source</label>
                    <select value={form.source} onChange={e => setForm({...form, source: e.target.value})} className={sel}>
                      {SOURCES.map(s => <option key={s}>{s}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Status</label>
                    <select value={form.status} onChange={e => setForm({...form, status: e.target.value as Lead['status']})} className={sel}>
                      {Object.entries(SL).map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Rating</label>
                    <select value={form.rating ?? ''} onChange={e => setForm({...form, rating: (e.target.value || undefined) as Lead['rating']})} className={sel}>
                      <option value="">— None —</option>
                      {RATINGS.map(r => <option key={r.value as string} value={r.value as string}>{r.label}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Lead Owner</label>
                    <input value={form.assignee} onChange={e => setForm({...form, assignee: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Deal Value (đ)</label>
                    <input type="number" value={form.value} onChange={e => setForm({...form, value: e.target.value})} className={inp}/>
                  </div>
                </div>
              ) : (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Website</label>
                    <input value={form.website} onChange={e => setForm({...form, website: e.target.value})} className={inp} placeholder="https://..."/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Industry</label>
                    <input value={form.industry} onChange={e => setForm({...form, industry: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">City</label>
                    <input value={form.city} onChange={e => setForm({...form, city: e.target.value})} className={inp}/>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-gray-500 mb-1">Country</label>
                    <input value={form.country} onChange={e => setForm({...form, country: e.target.value})} className={inp}/>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-xs font-bold text-gray-500 mb-1">Description</label>
                    <textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})}
                      rows={3} className={`${inp} resize-none`} placeholder="Notes about this lead..."/>
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3 px-5 pb-5 flex-shrink-0">
              <button onClick={closeModal} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Cancel</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">
                {editing ? 'Save Changes' : 'Create Lead'}
              </button>
            </div>
          </div>
        </div>
      )}

      {showLinkedIn && (
        <LinkedInModal
          onClose={() => setShowLinkedIn(false)}
          onImport={imported => {
            imported.forEach(c => addLead(c))
            setShowLinkedIn(false)
            notify(`Imported ${imported.length} leads from LinkedIn!`)
          }}
        />
      )}

      {showGoogle && (
        <GoogleContactsModal
          onClose={() => setShowGoogle(false)}
          onImport={imported => {
            imported.forEach(c => addLead(c))
            setShowGoogle(false)
            notify(`Imported ${imported.length} leads from Google Contacts!`)
          }}
        />
      )}
    </div>
  )
}
