import { useState, useMemo } from 'react'
import { Plus, X, Trash2, Edit2, CheckCircle2, Circle, Clock, AlertCircle, Flame } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import type { Task, TaskPriority, TaskStatus } from '../types'

const P_CFG: Record<TaskPriority, { label: string; cls: string; icon: JSX.Element }> = {
  low:    { label:'Thấp',   cls:'bg-gray-100 text-gray-500',     icon:<Circle size={14}/>         },
  medium: { label:'Trung',  cls:'bg-blue-100 text-blue-600',     icon:<Clock size={14}/>          },
  high:   { label:'Cao',    cls:'bg-orange-100 text-orange-600', icon:<AlertCircle size={14}/>    },
  urgent: { label:'Khẩn',   cls:'bg-red-100 text-red-600',       icon:<Flame size={14}/>          },
}
const S_CFG: Record<TaskStatus, { label: string; col: string; dot: string }> = {
  todo:        { label:'Cần làm',    col:'bg-gray-50 border-gray-200',    dot:'bg-gray-400'   },
  in_progress: { label:'Đang làm',   col:'bg-blue-50 border-blue-200',    dot:'bg-blue-500'   },
  done:        { label:'Hoàn thành', col:'bg-emerald-50 border-emerald-200', dot:'bg-emerald-500' },
}
const STATUSES = Object.keys(S_CFG) as TaskStatus[]
const BLANK = { title:'', description:'', priority:'medium' as TaskPriority, status:'todo' as TaskStatus, due_date:'', assignee:'', related_to:'' }

export default function Tasks() {
  const { tasks, addTask, updateTask, deleteTask, notify } = useCRMStore()
  const [editing, setEditing] = useState<Task | null>(null)
  const [showAdd, setShowAdd] = useState(false)
  const [form, setForm]       = useState(BLANK)
  const [filterP, setFilterP] = useState('all')

  const filtered = useMemo(() =>
    tasks.filter((t) => filterP === 'all' || t.priority === filterP),
    [tasks, filterP]
  )

  const byStatus = (s: TaskStatus) => filtered.filter((t) => t.status === s)

  const openAdd  = () => { setForm(BLANK); setShowAdd(true) }
  const openEdit = (t: Task) => { setEditing(t); setForm({ title: t.title, description: t.description ?? '', priority: t.priority, status: t.status, due_date: t.due_date ?? '', assignee: t.assignee ?? '', related_to: t.related_to ?? '' }) }
  const close    = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.title.trim()) return
    if (editing) { updateTask(editing.id, form); notify('Đã cập nhật task!') }
    else { addTask({ ...form, id: String(Date.now()), created_at: new Date().toISOString() }); notify('Thêm task thành công!') }
    close()
  }

  const cycleStatus = (t: Task) => {
    const order: TaskStatus[] = ['todo','in_progress','done']
    const next = order[(order.indexOf(t.status) + 1) % order.length]
    updateTask(t.id, { status: next })
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  const stats = [
    { l:'Tổng tasks', v:tasks.length },
    { l:'Cần làm',    v:tasks.filter(t=>t.status==='todo').length },
    { l:'Đang làm',   v:tasks.filter(t=>t.status==='in_progress').length },
    { l:'Hoàn thành', v:tasks.filter(t=>t.status==='done').length },
  ]

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
          {(['all',...Object.keys(P_CFG)] as const).map((v) => (
            <button key={v} onClick={() => setFilterP(v)} className={`px-3 py-2 text-xs font-bold transition-colors ${filterP === v ? 'bg-blue-500 text-white' : 'text-gray-500 hover:bg-gray-50'}`}>
              {v === 'all' ? 'Tất cả' : P_CFG[v as TaskPriority].label}
            </button>
          ))}
        </div>
        <button onClick={openAdd} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16} />Thêm Task
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {stats.map((s, i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-2xl font-extrabold text-gray-800">{s.v}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>

      {/* Kanban */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {STATUSES.map((status) => {
          const cfg   = S_CFG[status]
          const cards = byStatus(status)
          return (
            <div key={status}>
              <div className="flex items-center gap-2 mb-3 px-1">
                <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                <span className="text-sm font-bold text-gray-700">{cfg.label}</span>
                <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-bold">{cards.length}</span>
              </div>
              <div className="space-y-2.5 min-h-24">
                {cards.map((t) => (
                  <div key={t.id} className={`bg-white rounded-2xl p-4 border ${cfg.col} shadow-sm group`}>
                    <div className="flex items-start gap-2 mb-2">
                      <button onClick={() => cycleStatus(t)} className="mt-0.5 flex-shrink-0 text-gray-300 hover:text-blue-500 transition-colors">
                        {t.status === 'done' ? <CheckCircle2 size={18} className="text-emerald-500" /> : <Circle size={18} />}
                      </button>
                      <div className="flex-1 min-w-0">
                        <p className={`text-sm font-bold text-gray-800 ${t.status === 'done' ? 'line-through text-gray-400' : ''}`}>{t.title}</p>
                        {t.description && <p className="text-xs text-gray-400 mt-0.5 truncate">{t.description}</p>}
                      </div>
                    </div>
                    <div className="flex items-center justify-between flex-wrap gap-1">
                      <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-0.5 rounded-full ${P_CFG[t.priority].cls}`}>
                        {P_CFG[t.priority].icon}{P_CFG[t.priority].label}
                      </span>
                      <div className="flex items-center gap-1">
                        {t.due_date && <span className="text-xs text-gray-400">{t.due_date}</span>}
                        <div className="flex gap-0.5 opacity-0 group-hover:opacity-100 transition-opacity">
                          <button onClick={() => openEdit(t)} className="p-1 rounded hover:bg-blue-50 hover:text-blue-600 text-gray-300"><Edit2 size={12}/></button>
                          <button onClick={() => { deleteTask(t.id); notify('Đã xóa.','info') }} className="p-1 rounded hover:bg-red-50 hover:text-red-500 text-gray-300"><Trash2 size={12}/></button>
                        </div>
                      </div>
                    </div>
                    {(t.assignee || t.related_to) && (
                      <div className="mt-2 pt-2 border-t border-gray-100 flex gap-3 text-xs text-gray-400">
                        {t.assignee && <span>👤 {t.assignee}</span>}
                        {t.related_to && <span>🔗 {t.related_to}</span>}
                      </div>
                    )}
                  </div>
                ))}
                {cards.length === 0 && (
                  <div className="border-2 border-dashed border-gray-150 rounded-2xl p-6 text-center">
                    <p className="text-xs text-gray-300 font-medium">Không có task</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {(showAdd || editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-800">{editing ? 'Sửa Task' : 'Thêm Task mới'}</h3>
              <button onClick={close} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18}/></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-1">Tiêu đề *</label>
                <input value={form.title} onChange={(e) => setForm({...form, title:e.target.value})} className={inp} />
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-1">Mô tả</label>
                <textarea value={form.description} onChange={(e) => setForm({...form, description:e.target.value})} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 resize-none" />
              </div>
              {[['priority','Độ ưu tiên'],['status','Trạng thái']] .map(([k,l]) => (
                <div key={k}>
                  <label className="block text-xs font-bold text-gray-500 mb-1">{l}</label>
                  <select value={(form as any)[k]} onChange={(e) => setForm({...form,[k]:e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                    {k==='priority' ? Object.entries(P_CFG).map(([v,c])=><option key={v} value={v}>{c.label}</option>) : STATUSES.map((v)=><option key={v} value={v}>{S_CFG[v].label}</option>)}
                  </select>
                </div>
              ))}
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Hạn chót</label>
                <input type="date" value={form.due_date} onChange={(e)=>setForm({...form,due_date:e.target.value})} className={inp}/>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Phụ trách</label>
                <input value={form.assignee} onChange={(e)=>setForm({...form,assignee:e.target.value})} className={inp}/>
              </div>
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-1">Liên quan đến</label>
                <input value={form.related_to} onChange={(e)=>setForm({...form,related_to:e.target.value})} placeholder="Tên lead, deal, contact..." className={inp}/>
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={close} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">{editing?'Lưu':'Thêm Task'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
