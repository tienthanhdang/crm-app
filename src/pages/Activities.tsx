import { useState, useMemo } from 'react'
import { Plus, Phone, Mail, CalendarDays, CheckSquare, Check, X, Trash2 } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import type { Activity, ActivityType } from '../types'
import Badge from '../components/ui/Badge'

const TYPE_CFG: Record<ActivityType, { label: string; icon: JSX.Element; cls: string }> = {
  call:    { label:'Gọi điện', icon: <Phone size={16} />,        cls: 'bg-blue-100 text-blue-600'       },
  email:   { label:'Email',    icon: <Mail size={16} />,         cls: 'bg-purple-100 text-purple-600'   },
  meeting: { label:'Họp',      icon: <CalendarDays size={16} />, cls: 'bg-orange-100 text-orange-600'   },
  task:    { label:'Task',     icon: <CheckSquare size={16} />,  cls: 'bg-emerald-100 text-emerald-600' },
}

const BLANK = { type:'call' as ActivityType, title:'', contact:'', company:'', date:'', time:'', notes:'' }

export default function Activities() {
  const { activities, addActivity, updateActivity, notify } = useCRMStore()
  const [typeF,    setTypeF]   = useState('all')
  const [statusF,  setStatusF] = useState('all')
  const [showAdd,  setShowAdd] = useState(false)
  const [form,     setForm]    = useState(BLANK)

  const filtered = useMemo(() => activities.filter((a) =>
    (typeF === 'all' || a.type === typeF) && (statusF === 'all' || a.status === statusF)
  ), [activities, typeF, statusF])

  const complete = (id: string) => {
    updateActivity(id, { status: 'completed' })
    notify('Đã hoàn thành!')
  }

  const handleSave = () => {
    if (!form.title.trim()) return
    const newA: Activity = {
      ...form,
      id: String(Date.now()),
      status: 'upcoming',
      created_at: new Date().toISOString(),
    }
    addActivity(newA)
    setForm(BLANK)
    setShowAdd(false)
    notify('Thêm hoạt động thành công!')
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-5 gap-3">
        <div className="flex flex-col sm:flex-row gap-2">
          {/* Type filter — icon only on mobile, icon+text on desktop */}
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {(['all','call','email','meeting','task'] as const).map((v) => (
              <button key={v} onClick={() => setTypeF(v)}
                className={`flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 sm:px-4 py-2.5 text-xs font-bold transition-colors ${typeF === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {v === 'all'
                  ? <span>Tất cả</span>
                  : (
                    <>
                      <span className="flex-shrink-0">{TYPE_CFG[v].icon}</span>
                      <span className="hidden sm:inline">{TYPE_CFG[v].label}</span>
                    </>
                  )
                }
              </button>
            ))}
          </div>
          {/* Status filter */}
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {([['all','Tất cả'],['upcoming','Sắp tới'],['completed','Đã xong']] as const).map(([v, l]) => (
              <button key={v} onClick={() => setStatusF(v)}
                className={`flex-1 sm:flex-none px-4 py-2.5 text-xs font-bold transition-colors whitespace-nowrap ${statusF === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {l}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => setShowAdd(true)} className="flex items-center justify-center gap-1.5 px-5 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200 sm:w-auto">
          <Plus size={16} />Thêm hoạt động
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {(Object.entries(TYPE_CFG) as [ActivityType, typeof TYPE_CFG[ActivityType]][]).map(([t, cfg]) => {
          const all  = activities.filter((a) => a.type === t)
          const done = all.filter((a) => a.status === 'completed').length
          return (
            <div key={t} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
              <div className="flex items-center gap-2 mb-2">
                <div className={`p-1.5 rounded-lg ${cfg.cls}`}>{cfg.icon}</div>
                <span className="text-sm font-bold text-gray-700">{cfg.label}</span>
              </div>
              <p className="text-2xl font-extrabold text-gray-800">{all.length}</p>
              <p className="text-xs text-gray-400 mt-0.5">{done} xong · {all.length - done} còn lại</p>
            </div>
          )
        })}
      </div>

      {/* Timeline */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden divide-y divide-gray-50">
        {filtered.map((a) => {
          const cfg  = TYPE_CFG[a.type]
          const done = a.status === 'completed'
          return (
            <div key={a.id} className={`flex items-start gap-4 p-4 hover:bg-gray-50/70 transition-colors group ${done ? 'opacity-60' : ''}`}>
              <div className={`p-2.5 rounded-xl flex-shrink-0 mt-0.5 ${cfg.cls}`}>{cfg.icon}</div>
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-3 flex-wrap">
                  <div>
                    <p className={`text-sm font-bold text-gray-800 ${done ? 'line-through text-gray-400' : ''}`}>{a.title}</p>
                    <div className="flex items-center gap-3 mt-0.5">
                      <span className="text-xs text-gray-500 font-medium">{a.contact}</span>
                      {a.contact && a.company && <span className="text-xs text-gray-300">·</span>}
                      <span className="text-xs text-gray-400">{a.company}</span>
                    </div>
                    {a.notes && <p className="text-xs text-gray-400 mt-1 italic">📝 {a.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge status={a.status} label={done ? 'Xong' : 'Sắp tới'} />
                    <span className="text-xs text-gray-400 font-medium whitespace-nowrap">{a.date} {a.time}</span>
                    {!done && (
                      <button onClick={() => complete(a.id)}
                        className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 opacity-0 group-hover:opacity-100 transition-all">
                        <Check size={14} />
                      </button>
                    )}
                    <button
                      onClick={() => { updateActivity(a.id, { status: 'completed' }); notify('Đã xóa hoạt động.', 'info') }}
                      className="p-1.5 rounded-xl bg-red-50 text-red-400 hover:bg-red-100 opacity-0 group-hover:opacity-100 transition-all">
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )
        })}
        {filtered.length === 0 && (
          <div className="text-center py-16 text-gray-300">
            <p className="font-medium">Không có hoạt động</p>
          </div>
        )}
      </div>

      {/* Add Activity Modal */}
      {showAdd && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-800 text-lg">Thêm hoạt động mới</h3>
              <button onClick={() => setShowAdd(false)} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Loại</label>
                <select value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value as ActivityType })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {(Object.entries(TYPE_CFG) as [ActivityType, typeof TYPE_CFG[ActivityType]][]).map(([v, c]) => (
                    <option key={v} value={v}>{c.label}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Ngày</label>
                <input value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} type="date" className={inp} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-1">Tiêu đề *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="VD: Gọi điện follow-up Q1" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Liên hệ</label>
                <input value={form.contact} onChange={(e) => setForm({ ...form, contact: e.target.value })} className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Công ty</label>
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Giờ</label>
                <input value={form.time} onChange={(e) => setForm({ ...form, time: e.target.value })} type="time" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Ghi chú</label>
                <input value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} className={inp} />
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={() => setShowAdd(false)} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">Thêm hoạt động</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
