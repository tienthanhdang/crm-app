import { useState, useMemo } from 'react'
import { Plus, Phone, Mail, CalendarDays, CheckSquare, Check } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import Badge from '../components/ui/Badge'

const TYPE_CFG: Record<string, { label: string; icon: JSX.Element; cls: string }> = {
  call:    { label:'Gọi điện', icon: <Phone size={16} />,        cls: 'bg-blue-100 text-blue-600'    },
  email:   { label:'Email',    icon: <Mail size={16} />,         cls: 'bg-purple-100 text-purple-600' },
  meeting: { label:'Họp',      icon: <CalendarDays size={16} />, cls: 'bg-orange-100 text-orange-600' },
  task:    { label:'Task',     icon: <CheckSquare size={16} />,  cls: 'bg-emerald-100 text-emerald-600' },
}

export default function Activities() {
  const { activities, updateActivity, notify } = useCRMStore()
  const [typeF,   setTypeF]   = useState('all')
  const [statusF, setStatusF] = useState('all')

  const filtered = useMemo(() => activities.filter((a) =>
    (typeF === 'all' || a.type === typeF) && (statusF === 'all' || a.status === statusF)
  ), [activities, typeF, statusF])

  const complete = (id: string) => {
    updateActivity(id, { status: 'completed' })
    notify('Đã hoàn thành!')
  }

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {(['all','call','email','meeting','task'] as const).map((v) => (
              <button key={v} onClick={() => setTypeF(v)} className={`px-3 py-2 text-xs font-bold transition-colors ${typeF === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
                {v === 'all' ? 'Tất cả' : TYPE_CFG[v].label}
              </button>
            ))}
          </div>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {([['all','Tất cả'],['upcoming','Sắp tới'],['completed','Đã xong']] as const).map(([v, l]) => (
              <button key={v} onClick={() => setStatusF(v)} className={`px-3 py-2 text-xs font-bold transition-colors ${statusF === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>{l}</button>
            ))}
          </div>
        </div>
        <button className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16} />Thêm hoạt động
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {Object.entries(TYPE_CFG).map(([t, cfg]) => {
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
                      <span className="text-xs text-gray-300">·</span>
                      <span className="text-xs text-gray-400">{a.company}</span>
                    </div>
                    {a.notes && <p className="text-xs text-gray-400 mt-1 italic">📝 {a.notes}</p>}
                  </div>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge status={a.status} label={done ? 'Xong' : 'Sắp tới'} />
                    <span className="text-xs text-gray-400 font-medium whitespace-nowrap">{a.date} {a.time}</span>
                    {!done && (
                      <button
                        onClick={() => complete(a.id)}
                        className="p-1.5 rounded-xl bg-emerald-50 text-emerald-600 hover:bg-emerald-100 opacity-0 group-hover:opacity-100 transition-all"
                      >
                        <Check size={14} />
                      </button>
                    )}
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
    </div>
  )
}
