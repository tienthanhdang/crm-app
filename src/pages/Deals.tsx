import { useState } from 'react'
import { useCRMStore } from '../store/useCRMStore'
import { formatCurrency, stageConfig } from '../lib/utils'
import type { Deal, DealStage } from '../types'
import Avatar from '../components/ui/Avatar'
import { Target, Award, DollarSign, Plus, X, Edit2, Trash2 } from 'lucide-react'

const STAGES: DealStage[] = ['prospect','qualified','proposal','negotiation','won','lost']
const NEXT_STAGE: Partial<Record<DealStage, DealStage>> = {
  prospect: 'qualified', qualified: 'proposal', proposal: 'negotiation', negotiation: 'won',
}
const PROB: Record<DealStage, number> = { prospect:20, qualified:40, proposal:60, negotiation:80, won:100, lost:0 }
const BLANK = { title:'', company:'', value:'', stage:'prospect' as DealStage, close_date:'', assignee:'', probability:'' }

export default function Deals() {
  const { deals, addDeal, updateDeal, deleteDeal, notify } = useCRMStore()
  const [showAdd, setShowAdd]   = useState(false)
  const [editing, setEditing]   = useState<Deal | null>(null)
  const [form, setForm]         = useState(BLANK)

  const byStage  = (s: DealStage) => deals.filter((d) => d.stage === s)
  const sumStage = (s: DealStage) => byStage(s).reduce((acc, d) => acc + d.value, 0)

  const advance = (dealId: string, current: DealStage) => {
    const next = NEXT_STAGE[current]
    if (!next) return
    updateDeal(dealId, { stage: next, probability: PROB[next] })
    notify(`Deal → ${stageConfig[next].label}!`)
  }

  const openAdd = () => { setForm(BLANK); setShowAdd(true) }

  const openEdit = (d: Deal) => {
    setEditing(d)
    setForm({ title: d.title, company: d.company, value: String(d.value), stage: d.stage, close_date: d.close_date ?? '', assignee: d.assignee ?? '', probability: String(d.probability) })
  }

  const closeModal = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.title.trim() || !form.company.trim()) return
    const data: Partial<Deal> = {
      title: form.title, company: form.company,
      value: parseInt(form.value) || 0,
      stage: form.stage,
      close_date: form.close_date,
      assignee: form.assignee,
      probability: parseInt(form.probability) || PROB[form.stage],
    }
    if (editing) {
      updateDeal(editing.id, data)
      notify('Cập nhật deal thành công!')
    } else {
      addDeal({ ...data, id: String(Date.now()), created_at: new Date().toISOString() } as Deal)
      notify('Thêm deal thành công!')
    }
    closeModal()
  }

  const handleDelete = (d: Deal) => {
    deleteDeal(d.id)
    notify(`Đã xóa "${d.title}".`, 'info')
  }

  const pipeline = deals.filter((d) => !['won','lost'].includes(d.stage)).reduce((s, d) => s + d.value, 0)
  const wonVal   = deals.filter((d) => d.stage === 'won').reduce((s, d) => s + d.value, 0)
  const openDeals= deals.filter((d) => !['won','lost'].includes(d.stage)).length

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5">
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 flex-1">
          {[
            { label:'Pipeline đang mở', value:formatCurrency(pipeline), Icon:Target, bg:'bg-blue-50', ic:'text-blue-600' },
            { label:'Đã thắng (tháng)', value:formatCurrency(wonVal),   Icon:Award,  bg:'bg-emerald-50', ic:'text-emerald-600' },
            { label:'Deals đang mở',    value:`${openDeals} deals`,      Icon:DollarSign, bg:'bg-orange-50', ic:'text-orange-600' },
          ].map((s, i) => (
            <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm flex items-center gap-3">
              <div className={`p-2.5 rounded-xl ${s.bg}`}><s.Icon size={20} className={s.ic} /></div>
              <div>
                <p className="text-xs text-gray-400 font-semibold">{s.label}</p>
                <p className="font-extrabold text-gray-800">{s.value}</p>
              </div>
            </div>
          ))}
        </div>
        <button onClick={openAdd} className="ml-4 flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200 flex-shrink-0">
          <Plus size={16} /><span className="hidden sm:inline">Thêm Deal</span>
        </button>
      </div>

      {/* Kanban */}
      <div className="flex gap-3 overflow-x-auto pb-3">
        {STAGES.map((stage) => {
          const cfg = stageConfig[stage]
          const cards = byStage(stage)
          return (
            <div key={stage} className="flex-shrink-0 w-56">
              <div className="flex items-center justify-between mb-3 px-1">
                <div className="flex items-center gap-2">
                  <div className={`w-2.5 h-2.5 rounded-full ${cfg.dot}`} />
                  <span className="text-sm font-bold text-gray-700">{cfg.label}</span>
                  <span className="text-xs bg-gray-100 text-gray-500 px-1.5 py-0.5 rounded-full font-bold">{cards.length}</span>
                </div>
                <span className="text-xs text-gray-400 font-semibold">{formatCurrency(sumStage(stage))}</span>
              </div>

              <div className="space-y-2.5 min-h-32">
                {cards.map((deal) => (
                  <div key={deal.id} className={`bg-white rounded-2xl p-4 shadow-sm border ${cfg.border} kanban-card cursor-pointer group`}>
                    <p className="text-sm font-bold text-gray-800 leading-snug mb-2">{deal.title}</p>
                    <div className="flex items-center gap-1.5 mb-3">
                      <Avatar name={deal.company} id={deal.id} size={18} />
                      <span className="text-xs text-gray-500 truncate">{deal.company}</span>
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm font-extrabold text-gray-900">{formatCurrency(deal.value)}</span>
                      <div className="flex items-center gap-1">
                        <div className="w-14 bg-gray-100 rounded-full h-1.5">
                          <div className="h-1.5 rounded-full bg-blue-400" style={{ width: `${deal.probability}%` }} />
                        </div>
                        <span className="text-xs text-gray-400">{deal.probability}%</span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                      <span className="text-xs text-gray-400">{deal.close_date}</span>
                      <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                        {NEXT_STAGE[stage] && (
                          <button onClick={() => advance(deal.id, stage)}
                            className="text-xs px-2 py-1 bg-blue-50 text-blue-600 rounded-lg hover:bg-blue-100 font-bold">
                            Next →
                          </button>
                        )}
                        <button onClick={() => openEdit(deal)} className="p-1 rounded-lg hover:bg-gray-100 text-gray-300 hover:text-gray-600"><Edit2 size={12} /></button>
                        <button onClick={() => handleDelete(deal)} className="p-1 rounded-lg hover:bg-red-50 text-gray-300 hover:text-red-500"><Trash2 size={12} /></button>
                      </div>
                    </div>
                  </div>
                ))}
                {cards.length === 0 && (
                  <div className="border-2 border-dashed border-gray-150 rounded-2xl p-5 text-center">
                    <p className="text-xs text-gray-300 font-medium">Chưa có deal</p>
                  </div>
                )}
              </div>
            </div>
          )
        })}
      </div>

      {/* Add / Edit Modal */}
      {(showAdd || editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-800 text-lg">{editing ? 'Chỉnh sửa Deal' : 'Thêm Deal mới'}</h3>
              <button onClick={closeModal} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18} /></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              <div className="col-span-2">
                <label className="block text-xs font-bold text-gray-500 mb-1">Tên deal *</label>
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="VD: Hợp đồng phần mềm Q1" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Công ty *</label>
                <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Giá trị (đ)</label>
                <input value={form.value} onChange={(e) => setForm({ ...form, value: e.target.value })} type="number" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Stage</label>
                <select value={form.stage} onChange={(e) => setForm({ ...form, stage: e.target.value as DealStage, probability: String(PROB[e.target.value as DealStage]) })}
                  className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {STAGES.map((s) => <option key={s} value={s}>{stageConfig[s].label}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Xác suất (%)</label>
                <input value={form.probability} onChange={(e) => setForm({ ...form, probability: e.target.value })} type="number" min="0" max="100" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Ngày đóng</label>
                <input value={form.close_date} onChange={(e) => setForm({ ...form, close_date: e.target.value })} type="date" className={inp} />
              </div>
              <div>
                <label className="block text-xs font-bold text-gray-500 mb-1">Phụ trách</label>
                <input value={form.assignee} onChange={(e) => setForm({ ...form, assignee: e.target.value })} className={inp} />
              </div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={closeModal} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">
                {editing ? 'Lưu thay đổi' : 'Thêm Deal'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
