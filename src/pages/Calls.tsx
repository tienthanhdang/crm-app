import { useState, useMemo } from 'react'
import { Plus, Phone, PhoneIncoming, PhoneOutgoing, PhoneMissed, X, Trash2, Edit2, PhoneOff } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import type { Call, CallDirection, CallOutcome } from '../types'

const DIR_CFG: Record<CallDirection, { label:string; icon: JSX.Element; cls:string }> = {
  inbound:  { label:'Nhận', icon:<PhoneIncoming size={14}/>,  cls:'text-emerald-600 bg-emerald-50' },
  outbound: { label:'Gọi',  icon:<PhoneOutgoing size={14}/>, cls:'text-blue-600 bg-blue-50'       },
}
const OUT_CFG: Record<CallOutcome, { label:string; cls:string; icon: JSX.Element }> = {
  connected: { label:'Kết nối',   cls:'bg-emerald-100 text-emerald-700', icon:<Phone size={13}/>      },
  no_answer: { label:'Không bắt', cls:'bg-gray-100 text-gray-500',       icon:<PhoneMissed size={13}/>},
  voicemail: { label:'Thư thoại', cls:'bg-blue-100 text-blue-600',       icon:<PhoneOff size={13}/>   },
  busy:      { label:'Bận',       cls:'bg-orange-100 text-orange-600',   icon:<PhoneOff size={13}/>   },
}
const BLANK = { contact:'', company:'', direction:'outbound' as CallDirection, outcome:'connected' as CallOutcome, duration:'', notes:'', date:'', time:'', assignee:'' }

export default function Calls() {
  const { calls, addCall, updateCall, deleteCall, notify } = useCRMStore()
  const [filterD, setFilterD] = useState('all')
  const [filterO, setFilterO] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Call | null>(null)
  const [form, setForm]       = useState(BLANK)

  const filtered = useMemo(() => calls.filter((c) =>
    (filterD === 'all' || c.direction === filterD) && (filterO === 'all' || c.outcome === filterO)
  ), [calls, filterD, filterO])

  const openEdit = (c: Call) => { setEditing(c); setForm({ contact:c.contact, company:c.company??'', direction:c.direction, outcome:c.outcome, duration:String(c.duration??''), notes:c.notes??'', date:c.date, time:c.time??'', assignee:c.assignee??'' }) }
  const close = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.contact.trim()) return
    const data = { ...form, duration: parseInt(form.duration)||undefined }
    if (editing) { updateCall(editing.id, data); notify('Cập nhật cuộc gọi!') }
    else { addCall({ ...data, id:String(Date.now()), created_at:new Date().toISOString() }); notify('Đã thêm cuộc gọi!') }
    close()
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'
  const totalMin = calls.reduce((s,c) => s+(c.duration??0), 0)

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex gap-2 flex-wrap">
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {(['all','inbound','outbound'] as const).map((v) => (
              <button key={v} onClick={() => setFilterD(v)} className={`px-3 py-2 text-xs font-bold transition-colors ${filterD===v?'bg-blue-500 text-white':'text-gray-500 hover:bg-gray-50'}`}>
                {v==='all'?'Tất cả':DIR_CFG[v].label}
              </button>
            ))}
          </div>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
            {(['all',...Object.keys(OUT_CFG)] as const).map((v) => (
              <button key={v} onClick={() => setFilterO(v)} className={`px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${filterO===v?'bg-blue-500 text-white':'text-gray-500 hover:bg-gray-50'}`}>
                {v==='all'?'Kết quả':OUT_CFG[v as CallOutcome].label}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => { setForm(BLANK); setShowAdd(true) }} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16}/>Log cuộc gọi
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { l:'Tổng cuộc gọi', v:calls.length },
          { l:'Gọi ra',  v:calls.filter(c=>c.direction==='outbound').length },
          { l:'Kết nối', v:calls.filter(c=>c.outcome==='connected').length },
          { l:'Tổng phút', v:`${totalMin}p` },
        ].map((s,i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-2xl font-extrabold text-gray-800">{s.v}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-x-auto">
        <table className="w-full min-w-[640px]">
          <thead>
            <tr className="border-b border-gray-100 bg-gray-50/70">
              {['Liên hệ','Hướng','Kết quả','Thời gian','Ghi chú','Phụ trách',''].map((h,i) => (
                <th key={i} className="text-left text-xs font-bold text-gray-400 px-4 py-3 uppercase tracking-wider whitespace-nowrap">{h}</th>
              ))}
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-50">
            {filtered.map((c) => (
              <tr key={c.id} className="hover:bg-blue-50/30 transition-colors group">
                <td className="px-4 py-3">
                  <p className="text-sm font-bold text-gray-800">{c.contact}</p>
                  {c.company && <p className="text-xs text-gray-400">{c.company}</p>}
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${DIR_CFG[c.direction].cls}`}>
                    {DIR_CFG[c.direction].icon}{DIR_CFG[c.direction].label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <span className={`inline-flex items-center gap-1 text-xs font-bold px-2 py-1 rounded-full ${OUT_CFG[c.outcome].cls}`}>
                    {OUT_CFG[c.outcome].icon}{OUT_CFG[c.outcome].label}
                  </span>
                </td>
                <td className="px-4 py-3">
                  <p className="text-sm text-gray-700">{c.date} {c.time}</p>
                  {c.duration && <p className="text-xs text-gray-400">{c.duration} phút</p>}
                </td>
                <td className="px-4 py-3 text-sm text-gray-500 max-w-40 truncate">{c.notes}</td>
                <td className="px-4 py-3 text-sm text-gray-600">{c.assignee}</td>
                <td className="px-4 py-3">
                  <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button onClick={()=>openEdit(c)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-300"><Edit2 size={14}/></button>
                    <button onClick={()=>{deleteCall(c.id);notify('Đã xóa.','info')}} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300"><Trash2 size={14}/></button>
                  </div>
                </td>
              </tr>
            ))}
            {filtered.length===0 && (
              <tr><td colSpan={7} className="text-center py-14 text-gray-300">
                <Phone size={32} className="mx-auto mb-2"/><p className="font-medium">Chưa có cuộc gọi</p>
              </td></tr>
            )}
          </tbody>
        </table>
      </div>

      {(showAdd||editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-800">{editing?'Sửa cuộc gọi':'Log cuộc gọi mới'}</h3>
              <button onClick={close} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18}/></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Liên hệ *</label><input value={form.contact} onChange={e=>setForm({...form,contact:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Công ty</label><input value={form.company} onChange={e=>setForm({...form,company:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Hướng</label>
                <select value={form.direction} onChange={e=>setForm({...form,direction:e.target.value as CallDirection})} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {Object.entries(DIR_CFG).map(([v,c])=><option key={v} value={v}>{c.label}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Kết quả</label>
                <select value={form.outcome} onChange={e=>setForm({...form,outcome:e.target.value as CallOutcome})} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {Object.entries(OUT_CFG).map(([v,c])=><option key={v} value={v}>{c.label}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Ngày</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Giờ</label><input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Thời lượng (phút)</label><input type="number" value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Phụ trách</label><input value={form.assignee} onChange={e=>setForm({...form,assignee:e.target.value})} className={inp}/></div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Ghi chú</label><textarea value={form.notes} onChange={e=>setForm({...form,notes:e.target.value})} rows={2} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 resize-none"/></div>
            </div>
            <div className="flex gap-3 px-5 pb-5">
              <button onClick={close} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">{editing?'Lưu':'Thêm'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
