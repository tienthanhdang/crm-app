import { useState, useMemo } from 'react'
import { Search, Plus, Edit2, Trash2, Building2, X, Globe, Phone, Mail } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency } from '../lib/utils'
import type { Account, AccountType } from '../types'
import Avatar from '../components/ui/Avatar'

const TYPE_CFG: Record<AccountType, { label: string; cls: string }> = {
  customer:  { label: 'Khách hàng',  cls: 'bg-emerald-50 text-emerald-700' },
  partner:   { label: 'Đối tác',     cls: 'bg-blue-50 text-blue-700'       },
  prospect:  { label: 'Tiềm năng',   cls: 'bg-violet-50 text-violet-700'   },
  vendor:    { label: 'Nhà cung cấp',cls: 'bg-orange-50 text-orange-700'   },
}

const INDUSTRIES = ['Technology','Finance','Healthcare','Education','Manufacturing','Retail','Real Estate','Media','Logistics','Other']

const BLANK = { name:'', industry:'Technology', website:'', phone:'', email:'', city:'', country:'Vietnam', employees:'', revenue:'', type:'prospect' as AccountType, owner:'', description:'' }

export default function Accounts() {
  const { accounts, addAccount, updateAccount, deleteAccount, notify } = useCRMStore()
  const [search, setSearch]   = useState('')
  const [typeF,  setTypeF]    = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Account | null>(null)
  const [form, setForm]       = useState(BLANK)

  const filtered = useMemo(() => accounts.filter((a) => {
    const q = search.toLowerCase()
    return (!q || a.name.toLowerCase().includes(q) || (a.industry ?? '').toLowerCase().includes(q) || (a.city ?? '').toLowerCase().includes(q))
      && (typeF === 'all' || a.type === typeF)
  }), [accounts, search, typeF])

  const openAdd  = () => { setForm(BLANK); setShowAdd(true) }
  const openEdit = (a: Account) => {
    setEditing(a)
    setForm({ name: a.name, industry: a.industry ?? 'Technology', website: a.website ?? '', phone: a.phone ?? '', email: a.email ?? '', city: a.city ?? '', country: a.country ?? 'Vietnam', employees: String(a.employees ?? ''), revenue: String(a.revenue ?? ''), type: a.type, owner: a.owner ?? '', description: a.description ?? '' })
  }
  const closeModal = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.name.trim()) return
    const data: Omit<Account, 'id' | 'created_at'> = {
      ...form,
      employees: parseInt(form.employees) || undefined,
      revenue:   parseInt(form.revenue)   || undefined,
    }
    if (editing) {
      updateAccount(editing.id, data)
      notify('Cập nhật account thành công!')
    } else {
      addAccount({ ...data, id: String(Date.now()), created_at: new Date().toISOString() })
      notify('Thêm account thành công!')
    }
    closeModal()
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  const stats = [
    { l: 'Tổng accounts',  v: accounts.length,                                        c: 'text-blue-600 bg-blue-50'    },
    { l: 'Khách hàng',     v: accounts.filter((a) => a.type === 'customer').length,    c: 'text-emerald-600 bg-emerald-50' },
    { l: 'Tiềm năng',      v: accounts.filter((a) => a.type === 'prospect').length,    c: 'text-violet-600 bg-violet-50'   },
    { l: 'Doanh thu TB',   v: formatCurrency(accounts.reduce((s, a) => s + (a.revenue ?? 0), 0) / Math.max(accounts.length, 1)), c: 'text-orange-600 bg-orange-50' },
  ]

  return (
    <div className="p-3 md:p-6 fade-in">
      {/* Top bar */}
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm account..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm w-52 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
          </div>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {(['all', ...Object.keys(TYPE_CFG)] as const).map((v) => (
              <button key={v} onClick={() => setTypeF(v)}
                className={`px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${typeF === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {v === 'all' ? 'Tất cả' : TYPE_CFG[v as AccountType].label}
              </button>
            ))}
          </div>
        </div>
        <button onClick={openAdd} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16} />Thêm Account
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {stats.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
            <span className={`text-sm font-extrabold ${s.c} px-3 py-1 rounded-xl whitespace-nowrap`}>{s.v}</span>
            <span className="text-xs text-gray-500 font-medium">{s.l}</span>
          </div>
        ))}
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70">
              {['Công ty','Ngành','Liên hệ','Nhân sự / Doanh thu','Phụ trách','Loại',''].map((h, i) => (
                <th key={i} className="text-left text-xs font-bold text-gray-400 px-4 py-3 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((a) => (
              <tr key={a.id} className="hover:bg-blue-50/30 transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={a.name} id={a.id} size={36} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{a.name}</p>
                      <p className="text-xs text-gray-400 truncate">{a.city}{a.city && a.country ? ', ' : ''}{a.country}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{a.industry}</td>
                <td className="px-4 py-3">
                  <div className="space-y-0.5">
                    {a.email && <div className="flex items-center gap-1 text-xs text-gray-500"><Mail size={11} /><span className="truncate max-w-32">{a.email}</span></div>}
                    {a.phone && <div className="flex items-center gap-1 text-xs text-gray-500"><Phone size={11} />{a.phone}</div>}
                    {a.website && <div className="flex items-center gap-1 text-xs text-blue-500"><Globe size={11} /><span className="truncate max-w-32">{a.website}</span></div>}
                  </div>
                </td>
                <td className="px-4 py-3">
                  {a.employees && <p className="text-xs text-gray-600">{a.employees.toLocaleString()} nhân viên</p>}
                  {a.revenue   && <p className="text-xs font-bold text-gray-800">{formatCurrency(a.revenue)}</p>}
                </td>
                <td className="px-4 py-3 text-sm text-gray-600">{a.owner}</td>
                <td className="px-4 py-3">
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-full ${TYPE_CFG[a.type].cls}`}>{TYPE_CFG[a.type].label}</span>
                </td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(a)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-300"><Edit2 size={14} /></button>
                    <button onClick={() => { deleteAccount(a.id); notify(`Đã xóa ${a.name}.`, 'info') }} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center py-16">
                <div className="flex flex-col items-center gap-3 text-gray-300">
                  <Building2 size={40} />
                  <p className="font-medium">Chưa có account nào</p>
                </div>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Add/Edit Modal */}
      {(showAdd || editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
              <h3 className="font-extrabold text-gray-800 text-lg">{editing ? 'Chỉnh sửa Account' : 'Thêm Account mới'}</h3>
              <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
            </div>
            <div className="p-5 overflow-y-auto flex-1">
              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Tên công ty *</label>
                  <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inp} />
                </div>
                {([
                  ['industry','Ngành nghề'],['website','Website'],['phone','Điện thoại'],
                  ['email','Email'],['city','Thành phố'],['country','Quốc gia'],
                  ['employees','Số nhân viên'],['revenue','Doanh thu (đ)'],['owner','Phụ trách'],
                ] as [keyof typeof form, string][]).map(([k, l]) => (
                  <div key={k}>
                    <label className="block text-xs font-bold text-gray-500 mb-1">{l}</label>
                    {k === 'industry' ? (
                      <select value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                        {INDUSTRIES.map((s) => <option key={s}>{s}</option>)}
                      </select>
                    ) : (
                      <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
                        type={['employees','revenue'].includes(k) ? 'number' : 'text'} className={inp} />
                    )}
                  </div>
                ))}
                <div>
                  <label className="block text-xs font-bold text-gray-500 mb-1">Loại</label>
                  <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as AccountType })} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                    {Object.entries(TYPE_CFG).map(([v, c]) => <option key={v} value={v}>{c.label}</option>)}
                  </select>
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-bold text-gray-500 mb-1">Mô tả</label>
                  <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} rows={2}
                    className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 resize-none" />
                </div>
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5 flex-shrink-0">
              <button onClick={closeModal} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">{editing ? 'Lưu thay đổi' : 'Thêm Account'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
