import { useState, useMemo } from 'react'
import { Plus, CalendarDays, X, Trash2, Edit2, MapPin, Users, Check } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import type { Meeting, MeetingStatus } from '../types'

const S_CFG: Record<MeetingStatus, { label:string; cls:string }> = {
  scheduled:  { label:'Lên kế hoạch', cls:'bg-blue-100 text-blue-700'       },
  completed:  { label:'Hoàn thành',   cls:'bg-emerald-100 text-emerald-700' },
  cancelled:  { label:'Hủy',          cls:'bg-red-100 text-red-600'          },
}
const BLANK = { title:'', attendees:'', location:'', agenda:'', date:'', time:'', duration:'', status:'scheduled' as MeetingStatus, related_to:'' }

export default function Meetings() {
  const { meetings, addMeeting, updateMeeting, deleteMeeting, notify } = useCRMStore()
  const [filterS, setFilterS] = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Meeting | null>(null)
  const [form, setForm]       = useState(BLANK)

  const filtered = useMemo(() => [...meetings]
    .filter((m) => filterS==='all' || m.status===filterS)
    .sort((a,b) => (a.date+a.time||'').localeCompare(b.date+b.time||'')),
    [meetings, filterS]
  )

  const openEdit = (m: Meeting) => { setEditing(m); setForm({ title:m.title, attendees:m.attendees.join(', '), location:m.location??'', agenda:m.agenda??'', date:m.date, time:m.time??'', duration:String(m.duration??''), status:m.status, related_to:m.related_to??'' }) }
  const close = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.title.trim() || !form.date) return
    const data = { ...form, attendees: form.attendees.split(',').map(s=>s.trim()).filter(Boolean), duration: parseInt(form.duration)||undefined }
    if (editing) { updateMeeting(editing.id, data); notify('Cập nhật cuộc họp!') }
    else { addMeeting({ ...data, id:String(Date.now()), created_at:new Date().toISOString() }); notify('Đã thêm cuộc họp!') }
    close()
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  const upcoming = meetings.filter(m=>m.status==='scheduled').length
  const done     = meetings.filter(m=>m.status==='completed').length

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white">
          {(['all','scheduled','completed','cancelled'] as const).map((v) => (
            <button key={v} onClick={() => setFilterS(v)} className={`px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${filterS===v?'bg-blue-500 text-white':'text-gray-500 hover:bg-gray-50'}`}>
              {v==='all'?'Tất cả':S_CFG[v].label}
            </button>
          ))}
        </div>
        <button onClick={() => { setForm(BLANK); setShowAdd(true) }} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16}/>Thêm cuộc họp
        </button>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[{ l:'Tổng',v:meetings.length },{ l:'Sắp diễn ra',v:upcoming },{ l:'Hoàn thành',v:done },{ l:'Đã hủy',v:meetings.filter(m=>m.status==='cancelled').length }]
          .map((s,i)=>(
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-2xl font-extrabold text-gray-800">{s.v}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>

      <div className="space-y-3">
        {filtered.map((m) => (
          <div key={m.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-5 group">
            <div className="flex items-start justify-between gap-3 flex-wrap">
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1 flex-wrap">
                  <p className="text-sm font-bold text-gray-800">{m.title}</p>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${S_CFG[m.status].cls}`}>{S_CFG[m.status].label}</span>
                </div>
                <div className="flex flex-wrap gap-4 text-xs text-gray-500 mb-2">
                  <span className="flex items-center gap-1"><CalendarDays size={12}/>{m.date} {m.time}{m.duration?` · ${m.duration} phút`:''}</span>
                  {m.location && <span className="flex items-center gap-1"><MapPin size={12}/>{m.location}</span>}
                  {m.attendees.length>0 && <span className="flex items-center gap-1"><Users size={12}/>{m.attendees.slice(0,3).join(', ')}{m.attendees.length>3?` +${m.attendees.length-3}`:''}</span>}
                </div>
                {m.agenda && <p className="text-xs text-gray-400 italic bg-gray-50 rounded-lg px-3 py-2">📋 {m.agenda}</p>}
              </div>
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity flex-shrink-0">
                {m.status==='scheduled' && (
                  <button onClick={()=>{updateMeeting(m.id,{status:'completed'});notify('Đã hoàn thành!')}} className="p-1.5 rounded-lg bg-emerald-50 text-emerald-600 hover:bg-emerald-100"><Check size={14}/></button>
                )}
                <button onClick={()=>openEdit(m)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-300"><Edit2 size={14}/></button>
                <button onClick={()=>{deleteMeeting(m.id);notify('Đã xóa.','info')}} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300"><Trash2 size={14}/></button>
              </div>
            </div>
          </div>
        ))}
        {filtered.length===0 && (
          <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm text-gray-300">
            <CalendarDays size={36} className="mx-auto mb-3"/><p className="font-medium">Chưa có cuộc họp nào</p>
          </div>
        )}
      </div>

      {(showAdd||editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in max-h-[90vh] flex flex-col">
            <div className="flex items-center justify-between p-5 border-b border-gray-100 flex-shrink-0">
              <h3 className="font-extrabold text-gray-800">{editing?'Sửa cuộc họp':'Thêm cuộc họp mới'}</h3>
              <button onClick={close} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18}/></button>
            </div>
            <div className="p-5 overflow-y-auto flex-1 grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Tiêu đề *</label><input value={form.title} onChange={e=>setForm({...form,title:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Ngày *</label><input type="date" value={form.date} onChange={e=>setForm({...form,date:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Giờ</label><input type="time" value={form.time} onChange={e=>setForm({...form,time:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Thời lượng (phút)</label><input type="number" value={form.duration} onChange={e=>setForm({...form,duration:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Trạng thái</label>
                <select value={form.status} onChange={e=>setForm({...form,status:e.target.value as MeetingStatus})} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {Object.entries(S_CFG).map(([v,c])=><option key={v} value={v}>{c.label}</option>)}
                </select>
              </div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Địa điểm</label><input value={form.location} onChange={e=>setForm({...form,location:e.target.value})} placeholder="VD: Phòng họp A, Google Meet..." className={inp}/></div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Người tham dự (phân cách bằng dấu phẩy)</label><input value={form.attendees} onChange={e=>setForm({...form,attendees:e.target.value})} placeholder="Nguyễn A, Trần B, ..." className={inp}/></div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Nội dung / Agenda</label><textarea value={form.agenda} onChange={e=>setForm({...form,agenda:e.target.value})} rows={3} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 resize-none"/></div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Liên quan đến</label><input value={form.related_to} onChange={e=>setForm({...form,related_to:e.target.value})} placeholder="Tên lead, deal, contact..." className={inp}/></div>
            </div>
            <div className="flex gap-3 px-5 pb-5 flex-shrink-0">
              <button onClick={close} className="flex-1 py-2 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-gray-50">Hủy</button>
              <button onClick={handleSave} className="flex-1 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600">{editing?'Lưu':'Thêm'}</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
