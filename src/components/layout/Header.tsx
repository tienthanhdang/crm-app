import { useState } from 'react'
import { Bell, Calendar, DollarSign, Users, Menu } from 'lucide-react'

interface Props {
  title: string
  onMenuClick: () => void
}

const NOTIFS = [
  { Icon: Calendar,  text: 'Demo StartupVN lúc 09:00 ngày mai', time: '5 phút trước',  color: 'bg-blue-100 text-blue-600'       },
  { Icon: DollarSign,text: 'Deal "LogiViet" đã WON!',           time: '2 giờ trước',   color: 'bg-emerald-100 text-emerald-600' },
  { Icon: Users,     text: '3 leads mới từ website hôm nay',    time: '4 giờ trước',   color: 'bg-purple-100 text-purple-600'   },
]

export default function Header({ title, onMenuClick }: Props) {
  const [open, setOpen] = useState(false)

  return (
    <header className="bg-white/95 backdrop-blur border-b border-gray-100 px-4 md:px-6 py-4 flex items-center justify-between sticky top-0 z-20 gap-3">
      <div className="flex items-center gap-3 min-w-0">
        <button
          onClick={onMenuClick}
          className="p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500 flex-shrink-0"
        >
          <Menu size={20} />
        </button>
        <h1 className="text-lg md:text-xl font-extrabold text-gray-900 truncate">{title}</h1>
      </div>

      <div className="flex items-center gap-2 flex-shrink-0">
        <div className="relative">
          <button
            onClick={() => setOpen((v) => !v)}
            className="relative p-2 rounded-xl hover:bg-gray-100 transition-colors text-gray-500"
          >
            <Bell size={20} />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
          </button>

          {open && (
            <>
              {/* Backdrop */}
              <div className="fixed inset-0 z-40" onClick={() => setOpen(false)} />
              <div className="absolute right-0 top-full mt-2 w-72 md:w-80 bg-white rounded-2xl shadow-2xl border border-gray-100 z-50 overflow-hidden">
                <div className="px-4 py-3 border-b border-gray-100 flex items-center justify-between">
                  <span className="font-bold text-gray-800">Thông báo</span>
                  <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full font-semibold">
                    {NOTIFS.length} mới
                  </span>
                </div>
                {NOTIFS.map((n, i) => (
                  <div key={i} className="flex items-start gap-3 px-4 py-3 hover:bg-gray-50 cursor-pointer border-b border-gray-50 last:border-0">
                    <div className={`p-2 rounded-lg flex-shrink-0 ${n.color}`}><n.Icon size={14} /></div>
                    <div>
                      <p className="text-sm text-gray-700 leading-tight">{n.text}</p>
                      <p className="text-xs text-gray-400 mt-0.5">{n.time}</p>
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold cursor-pointer flex-shrink-0">
          TD
        </div>
      </div>
    </header>
  )
}
