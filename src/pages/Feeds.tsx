import { useState, useMemo } from 'react'
import { Send, Star, Users, DollarSign, Activity, Building2, CheckSquare, Trash2 } from 'lucide-react'
import { useCRMStore } from '../store/useCRMStore'
import type { FeedPost } from '../types'
import Avatar from '../components/ui/Avatar'

function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime()
  const m = Math.floor(diff/60000)
  if (m<1) return 'Vừa xong'
  if (m<60) return `${m} phút trước`
  const h = Math.floor(m/60)
  if (h<24) return `${h} giờ trước`
  return `${Math.floor(h/24)} ngày trước`
}

interface FeedItem {
  id: string; type: string; content: string; author?: string
  entity?: string; created_at: string; icon: JSX.Element; color: string
}

export default function Feeds() {
  const { leads, contacts, deals, activities, tasks, calls, meetings, feedPosts, addFeedPost, deleteFeedPost, notify } = useCRMStore()
  const [post, setPost] = useState('')
  const [filter, setFilter] = useState('all')

  const autoItems: FeedItem[] = useMemo(() => {
    const items: FeedItem[] = []
    leads.slice(0,8).forEach((l) => items.push({ id:`l-${l.id}`, type:'lead', content:`Lead mới: **${l.name}** từ ${l.source}`, entity:l.company, created_at:l.created_at, icon:<Star size={14}/>, color:'bg-violet-100 text-violet-600' }))
    contacts.slice(0,5).forEach((c) => items.push({ id:`c-${c.id}`, type:'contact', content:`Contact mới: **${c.name}** — ${c.role||''}`, entity:c.company, created_at:c.created_at, icon:<Users size={14}/>, color:'bg-blue-100 text-blue-600' }))
    deals.slice(0,6).forEach((d) => items.push({ id:`d-${d.id}`, type:'deal', content:`Deal: **${d.title}** — ${d.stage}`, entity:d.company, created_at:d.created_at, icon:<DollarSign size={14}/>, color:'bg-emerald-100 text-emerald-600' }))
    activities.filter(a=>a.status==='completed').slice(0,5).forEach((a) => items.push({ id:`a-${a.id}`, type:'activity', content:`Hoàn thành: **${a.title}**`, entity:a.company, created_at:a.created_at, icon:<Activity size={14}/>, color:'bg-orange-100 text-orange-600' }))
    tasks.filter(t=>t.status==='done').slice(0,4).forEach((t) => items.push({ id:`t-${t.id}`, type:'task', content:`Task xong: **${t.title}**`, entity:t.assignee, created_at:t.created_at, icon:<CheckSquare size={14}/>, color:'bg-teal-100 text-teal-600' }))
    calls.slice(0,4).forEach((c) => items.push({ id:`ca-${c.id}`, type:'call', content:`Cuộc gọi với **${c.contact}** — ${c.outcome==='connected'?'kết nối':'không bắt máy'}`, entity:c.company, created_at:c.created_at, icon:<Building2 size={14}/>, color:'bg-pink-100 text-pink-600' }))
    meetings.slice(0,3).forEach((m) => items.push({ id:`m-${m.id}`, type:'meeting', content:`Cuộc họp: **${m.title}**`, entity:m.location, created_at:m.created_at, icon:<Activity size={14}/>, color:'bg-indigo-100 text-indigo-600' }))
    return items.sort((a,b) => new Date(b.created_at).getTime()-new Date(a.created_at).getTime())
  }, [leads,contacts,deals,activities,tasks,calls,meetings])

  const manualItems: FeedItem[] = feedPosts.map((p) => ({
    id: p.id, type: 'post', content: p.content, author: p.author,
    created_at: p.created_at, icon: <Send size={14}/>, color: 'bg-blue-100 text-blue-600'
  }))

  const all = [...manualItems, ...autoItems].sort((a,b) => new Date(b.created_at).getTime()-new Date(a.created_at).getTime())
  const displayed = filter==='all' ? all : filter==='posts' ? manualItems : autoItems.filter(i=>i.type===filter)

  const handlePost = () => {
    if (!post.trim()) return
    const p: FeedPost = { id:String(Date.now()), author:'Tiến Đặng', content:post.trim(), type:'post', created_at:new Date().toISOString() }
    addFeedPost(p)
    setPost('')
    notify('Đã đăng!')
  }

  const renderContent = (c: string) => c.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')

  return (
    <div className="p-3 md:p-6 fade-in max-w-2xl mx-auto">

      {/* Compose */}
      <div className="bg-white rounded-2xl border border-gray-100 shadow-sm p-4 mb-5">
        <div className="flex gap-3">
          <Avatar name="Tiến Đặng" id="me" size={38} />
          <div className="flex-1">
            <textarea value={post} onChange={e=>setPost(e.target.value)} onKeyDown={e=>{ if(e.key==='Enter'&&e.ctrlKey) handlePost() }}
              placeholder="Chia sẻ cập nhật với team... (Ctrl+Enter để đăng)"
              rows={2}
              className="w-full px-3 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 resize-none mb-2" />
            <div className="flex justify-end">
              <button onClick={handlePost} disabled={!post.trim()}
                className="flex items-center gap-1.5 px-4 py-1.5 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 disabled:opacity-40 transition-colors">
                <Send size={14}/>Đăng
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 mb-5 overflow-x-auto pb-1">
        {[['all','Tất cả'],['posts','Bài đăng'],['lead','Leads'],['deal','Deals'],['activity','Activities'],['task','Tasks']].map(([v,l])=>(
          <button key={v} onClick={()=>setFilter(v)} className={`px-3 py-1.5 text-xs font-bold rounded-full whitespace-nowrap transition-colors ${filter===v?'bg-blue-500 text-white':'bg-white border border-gray-200 text-gray-500 hover:bg-gray-50'}`}>{l}</button>
        ))}
      </div>

      {/* Feed */}
      <div className="space-y-3">
        {displayed.length===0 && (
          <div className="text-center py-16 text-gray-300 bg-white rounded-2xl border border-gray-100">
            <p className="font-medium">Chưa có hoạt động nào</p>
          </div>
        )}
        {displayed.map((item) => (
          <div key={item.id} className="bg-white rounded-2xl border border-gray-100 shadow-sm px-4 py-3.5 group">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-xl flex-shrink-0 ${item.color}`}>{item.icon}</div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700" dangerouslySetInnerHTML={{ __html: renderContent(item.content) }} />
                {item.entity && <p className="text-xs text-gray-400 mt-0.5">{item.entity}</p>}
                <p className="text-xs text-gray-300 mt-1">{timeAgo(item.created_at)}</p>
              </div>
              {item.type==='post' && (
                <button onClick={()=>{deleteFeedPost(item.id);notify('Đã xóa.','info')}}
                  className="p-1.5 rounded-lg hover:bg-red-50 text-gray-200 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-all flex-shrink-0">
                  <Trash2 size={13}/>
                </button>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
