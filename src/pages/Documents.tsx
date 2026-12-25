import { useState, useMemo } from 'react'
import { Plus, X, Trash2, Edit2, FileText, FileSpreadsheet, FileImage, File, Link, Search } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import type { Document } from '../types'

const EXT_ICON: Record<string, JSX.Element> = {
  pdf:  <FileText size={20} className="text-red-500"/>,
  xlsx: <FileSpreadsheet size={20} className="text-emerald-600"/>,
  xls:  <FileSpreadsheet size={20} className="text-emerald-600"/>,
  docx: <FileText size={20} className="text-blue-600"/>,
  doc:  <FileText size={20} className="text-blue-600"/>,
  png:  <FileImage size={20} className="text-purple-500"/>,
  jpg:  <FileImage size={20} className="text-purple-500"/>,
  jpeg: <FileImage size={20} className="text-purple-500"/>,
}
const getIcon = (type: string) => EXT_ICON[type.toLowerCase()] ?? <File size={20} className="text-gray-400"/>

const FILE_TYPES = ['PDF','Word','Excel','PowerPoint','Image','Link','Other']
const BLANK = { name:'', file_type:'PDF', size:'', url:'', related_to:'', tags:'', owner:'' }

export default function Documents() {
  const { documents, addDocument, updateDocument, deleteDocument, notify } = useCRMStore()
  const [search, setSearch]   = useState('')
  const [typeF,  setTypeF]    = useState('all')
  const [showAdd, setShowAdd] = useState(false)
  const [editing, setEditing] = useState<Document | null>(null)
  const [form, setForm]       = useState(BLANK)

  const filtered = useMemo(() => documents.filter((d) => {
    const q = search.toLowerCase()
    return (!q || d.name.toLowerCase().includes(q) || (d.related_to??'').toLowerCase().includes(q))
      && (typeF==='all' || d.file_type===typeF)
  }), [documents, search, typeF])

  const openEdit = (d: Document) => { setEditing(d); setForm({ name:d.name, file_type:d.file_type, size:d.size??'', url:d.url??'', related_to:d.related_to??'', tags:d.tags.join(', '), owner:d.owner??'' }) }
  const close = () => { setShowAdd(false); setEditing(null) }

  const handleSave = () => {
    if (!form.name.trim()) return
    const data = { ...form, tags: form.tags.split(',').map(s=>s.trim()).filter(Boolean) }
    if (editing) { updateDocument(editing.id, data); notify('Đã cập nhật!') }
    else { addDocument({ ...data, id:String(Date.now()), created_at:new Date().toISOString() }); notify('Đã thêm tài liệu!') }
    close()
  }

  const inp = 'w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100'

  return (
    <div className="p-3 md:p-6 fade-in">
      <div className="flex items-center justify-between mb-5 flex-wrap gap-3">
        <div className="flex items-center gap-3 flex-wrap">
          <div className="relative">
            <Search size={15} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"/>
            <input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Tìm tài liệu..."
              className="pl-9 pr-4 py-2 bg-white border border-gray-200 rounded-xl text-sm w-48 focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"/>
          </div>
          <div className="flex border border-gray-200 rounded-xl overflow-hidden bg-white overflow-x-auto">
            {(['all',...FILE_TYPES]).map((v) => (
              <button key={v} onClick={() => setTypeF(v)} className={`px-3 py-2 text-xs font-bold transition-colors whitespace-nowrap ${typeF===v?'bg-blue-500 text-white':'text-gray-500 hover:bg-gray-50'}`}>
                {v==='all'?'Tất cả':v}
              </button>
            ))}
          </div>
        </div>
        <button onClick={() => { setForm(BLANK); setShowAdd(true) }} className="flex items-center gap-1.5 px-4 py-2 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 shadow-sm shadow-blue-200">
          <Plus size={16}/>Thêm tài liệu
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-5">
        {[
          { l:'Tổng tài liệu', v:documents.length },
          { l:'PDF', v:documents.filter(d=>d.file_type==='PDF').length },
          { l:'Word/Excel', v:documents.filter(d=>['Word','Excel'].includes(d.file_type)).length },
          { l:'Khác', v:documents.filter(d=>!['PDF','Word','Excel'].includes(d.file_type)).length },
        ].map((s,i) => (
          <div key={i} className="bg-white rounded-2xl p-4 border border-gray-100 shadow-sm">
            <p className="text-2xl font-extrabold text-gray-800">{s.v}</p>
            <p className="text-xs text-gray-400 mt-0.5">{s.l}</p>
          </div>
        ))}
      </div>

      {/* Grid view */}
      {filtered.length === 0 ? (
        <div className="bg-white rounded-2xl border border-gray-100 p-14 text-center shadow-sm text-gray-300">
          <FileText size={36} className="mx-auto mb-3"/><p className="font-medium">Chưa có tài liệu nào</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {filtered.map((d) => (
            <div key={d.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 group hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <div className="p-2.5 bg-gray-50 rounded-xl">{getIcon(d.file_type)}</div>
                <div className="flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                  <button onClick={()=>openEdit(d)} className="p-1.5 rounded-lg hover:bg-blue-50 hover:text-blue-600 text-gray-300"><Edit2 size={13}/></button>
                  <button onClick={()=>{deleteDocument(d.id);notify('Đã xóa.','info')}} className="p-1.5 rounded-lg hover:bg-red-50 hover:text-red-500 text-gray-300"><Trash2 size={13}/></button>
                </div>
              </div>
              <p className="text-sm font-bold text-gray-800 truncate mb-1">{d.name}</p>
              <div className="flex items-center gap-2 flex-wrap mb-2">
                <span className="text-xs bg-gray-100 text-gray-500 px-2 py-0.5 rounded-full font-medium">{d.file_type}</span>
                {d.size && <span className="text-xs text-gray-400">{d.size}</span>}
              </div>
              {d.related_to && <p className="text-xs text-gray-400 mb-2">🔗 {d.related_to}</p>}
              {d.tags.length>0 && (
                <div className="flex flex-wrap gap-1">
                  {d.tags.map((t)=><span key={t} className="text-xs bg-blue-50 text-blue-500 px-1.5 py-0.5 rounded-full">{t}</span>)}
                </div>
              )}
              {d.url && (
                <a href={d.url} target="_blank" rel="noopener noreferrer"
                  className="mt-3 flex items-center gap-1 text-xs text-blue-500 hover:underline font-medium">
                  <Link size={12}/>Mở tài liệu
                </a>
              )}
            </div>
          ))}
        </div>
      )}

      {(showAdd||editing) && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md fade-in">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="font-extrabold text-gray-800">{editing?'Sửa tài liệu':'Thêm tài liệu mới'}</h3>
              <button onClick={close} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400"><X size={18}/></button>
            </div>
            <div className="p-5 grid grid-cols-2 gap-3">
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Tên tài liệu *</label><input value={form.name} onChange={e=>setForm({...form,name:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Loại file</label>
                <select value={form.file_type} onChange={e=>setForm({...form,file_type:e.target.value})} className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 bg-white">
                  {FILE_TYPES.map(t=><option key={t}>{t}</option>)}
                </select>
              </div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Kích thước</label><input value={form.size} onChange={e=>setForm({...form,size:e.target.value})} placeholder="VD: 2.5 MB" className={inp}/></div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Link / URL</label><input value={form.url} onChange={e=>setForm({...form,url:e.target.value})} placeholder="https://..." className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Liên quan đến</label><input value={form.related_to} onChange={e=>setForm({...form,related_to:e.target.value})} className={inp}/></div>
              <div><label className="block text-xs font-bold text-gray-500 mb-1">Người upload</label><input value={form.owner} onChange={e=>setForm({...form,owner:e.target.value})} className={inp}/></div>
              <div className="col-span-2"><label className="block text-xs font-bold text-gray-500 mb-1">Tags (phân cách bằng dấu phẩy)</label><input value={form.tags} onChange={e=>setForm({...form,tags:e.target.value})} placeholder="hợp đồng, q1-2026, ..." className={inp}/></div>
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
