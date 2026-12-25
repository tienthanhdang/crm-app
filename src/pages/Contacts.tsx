import { useState, useMemo } from 'react'
import { Search, Plus, Edit2, Trash2, X } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency } from '../lib/utils'
import type { Contact } from '../types'
import Avatar from '../components/ui/Avatar'
import Badge from '../components/ui/Badge'

const FILTERS: [string, string][] = [['all','Tất cả'],['active','Hoạt động'],['inactive','Không HĐ']]
const BLANK = { name:'', email:'', phone:'', company:'', role:'', city:'', status:'active' as const }

export default function Contacts() {
  const { contacts, addContact, updateContact, deleteContact, notify } = useCRMStore()
  const [search, setSearch]     = useState('')
  const [filter, setFilter]     = useState('all')
  const [showAdd, setShowAdd]   = useState(false)
  const [editing, setEditing]   = useState<Contact | null>(null)
  const [form, setForm]         = useState(BLANK)

  const filtered = useMemo(() => contacts.filter((c) => {
    const q = search.toLowerCase()
    return (!q || c.name.toLowerCase().includes(q) || (c.company||'').toLowerCase().includes(q) || c.email.toLowerCase().includes(q))
      && (filter === 'all' || c.status === filter)
  }), [contacts, search, filter])

  const openAdd = () => { setForm(BLANK); setShowAdd(true) }

  const openEdit = (c: Contact) => {
    setEditing(c)
    setForm({ name: c.name, email: c.email, phone: c.phone ?? '', company: c.company ?? '', role: c.role ?? '', city: c.city ?? '', status: c.status })
  }

  const closeModal = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.name.trim() || !form.email.trim()) return
    if (editing) {
      updateContact(editing.id, form)
      notify('Cập nhật contact thành công!')
    } else {
      const newC: Contact = { ...form, id: String(Date.now()), value: 0, tags: [], last_contact: new Date().toISOString().split('T')[0], created_at: new Date().toISOString() }
      addContact(newC)
      notify('Thêm contact thành công!')
    }
    closeModal()
  }

  const handleDelete = (c: Contact) => {
    deleteContact(c.id)
    notify(`Đã xóa ${c.name}.`, 'info')
  }

  const Field = ({ k, label }: { k: keyof typeof form; label: string }) => (
    <div>
      <label className="block text-xs font-bold text-gray-500 mb-1">{label}</label>
      {k === 'status' ? (
        <select value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value as Contact['status'] })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
          <option value="active">Hoạt động</option>
          <option value="inactive">Không hoạt động</option>
        </select>
      ) : (
        <input value={form[k]} onChange={(e) => setForm({ ...form, [k]: e.target.value })}
          className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
      )}
    </div>
  )

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Tìm contact..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm w-56 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100" />
          </div>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {FILTERS.map(([v, l]) => (
              <button key={v} onClick={() => setFilter(v)} className={`px-3 py-2 text-xs font-semibold transition-colors ${filter === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>{l}</button>
            ))}
          </div>
        </div>
        <button onClick={openAdd} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16} />Thêm Contact
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        {[
          { l:'Tổng contacts', v:contacts.length, c:'text-blue-600 bg-blue-50' },
          { l:'Đang hoạt động', v:contacts.filter(c=>c.status==='active').length, c:'text-emerald-600 bg-emerald-50' },
          { l:'Giá trị TB', v:formatCurrency(contacts.reduce((s,c)=>s+c.value,0)/Math.max(contacts.length,1)), c:'text-violet-600 bg-violet-50' },
        ].map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
            <span className={`text-base font-extrabold ${s.c} px-3 py-1 rounded-xl`}>{s.v}</span>
            <span className="text-sm text-gray-500 font-medium">{s.l}</span>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full min-w-[700px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70">
              {['Contact','Liên hệ','Công ty & Địa điểm','Giá trị','Trạng thái','Liên hệ cuối',''].map((h, i) => (
                <th key={i} className="text-left text-xs font-bold text-gray-400 px-4 py-3 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-blue-50/30 transition-colors group">
                <td className="px-4 py-3">
                  <div className="flex items-center gap-3">
                    <Avatar name={c.name} id={c.id} size={36} />
                    <div className="min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate max-w-36">{c.name}</p>
                      <p className="text-xs text-gray-400 font-medium truncate max-w-36">{c.role}</p>
                    </div>
                  </div>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-gray-600 truncate max-w-40">{c.email}</p>
                  <p className="text-xs text-gray-400">{c.phone}</p>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm font-semibold text-gray-700 truncate max-w-32">{c.company}</p>
                  <p className="text-xs text-gray-400">{c.city}</p>
                </td>
                <td className="px-4 py-3 font-extrabold text-gray-800 text-sm">{formatCurrency(c.value)}</td>
                <td className="px-4 py-3">
                  <Badge status={c.status} label={c.status === 'active' ? 'Hoạt động' : 'Không HĐ'} />
                </td>
                <td className="px-4 py-3 text-xs text-gray-400 font-medium">{c.last_contact}</td>
                <td className="px-4 py-3">
                  <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={() => openEdit(c)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 transition-colors text-gray-300"><Edit2 size={14} /></button>
                    <button onClick={() => handleDelete(c)} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 transition-colors text-gray-300"><Trash2 size={14} /></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length === 0 && (
              <tr><td colSpan={7} className="text-center py-16 text-gray-300">
                <p className="font-medium">Không tìm thấy contact</p>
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
              <h3 className="font-extrabold text-gray-800 text-lg">{editing ? 'Chỉnh sửa Contact' : 'Thêm Contact mới'}</h3>
              <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              <Field k="name"    label="Họ tên *" />
              <Field k="email"   label="Email *" />
              <Field k="phone"   label="Điện thoại" />
              <Field k="role"    label="Chức vụ" />
              <Field k="company" label="Công ty" />
              <Field k="city"    label="Thành phố" />
              <div className="col-span-2"><Field k="status" label="Trạng thái" /></div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={closeModal} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">
                {editing ? 'Lưu thay đổi' : 'Thêm Contact'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
