import { useState } from 'react'
import { Search, X, Check, Users, RefreshCw } from 'lucide-react'
import type { Lead } from '../types'
import Avatar from './ui/Avatar'

interface Props {
  onClose: () => void
  onImport: (leads: Lead[]) => void
}

type Step = 'signin' | 'loading' | 'contacts'

const MOCK_GOOGLE_CONTACTS = [
  { id: 'g1',  name: 'Nguyễn Minh Khoa',  email: 'khoa.nguyen@techviet.com',   phone: '0901 234 567', company: 'TechViet Solutions', photo: null },
  { id: 'g2',  name: 'Trần Thị Lan',       email: 'lan.tran@fintechvn.io',      phone: '0912 345 678', company: 'FinTech VN',          photo: null },
  { id: 'g3',  name: 'Phạm Văn Đức',       email: 'duc.pham@digitalagency.vn',  phone: '0923 456 789', company: 'Digital Agency',      photo: null },
  { id: 'g4',  name: 'Lê Thị Hoa',         email: 'hoa.le@saigontech.com',      phone: '0934 567 890', company: 'Saigon Tech',         photo: null },
  { id: 'g5',  name: 'Vũ Hoàng Nam',       email: 'nam.vu@startuplab.vn',       phone: '0945 678 901', company: 'Startup Lab',         photo: null },
  { id: 'g6',  name: 'Đặng Thu Hương',     email: 'huong.dang@ecommerce.vn',    phone: '0956 789 012', company: 'VN E-Commerce',       photo: null },
  { id: 'g7',  name: 'Bùi Quang Hải',      email: 'hai.bui@cloudservices.com',  phone: '0967 890 123', company: 'Cloud Services VN',   photo: null },
  { id: 'g8',  name: 'Hồ Thị Mai',         email: 'mai.ho@mediagroup.vn',       phone: '0978 901 234', company: 'Media Group VN',      photo: null },
  { id: 'g9',  name: 'Phan Trọng Nghĩa',   email: 'nghia.phan@logistics.vn',    phone: '0989 012 345', company: 'VN Logistics',        photo: null },
  { id: 'g10', name: 'Đinh Thị Thanh',     email: 'thanh.dinh@education.vn',    phone: '0990 123 456', company: 'EduTech Vietnam',     photo: null },
  { id: 'g11', name: 'Ngô Minh Tuấn',      email: 'tuan.ngo@realestate.vn',     phone: '0901 234 123', company: 'Real Estate Pro',     photo: null },
  { id: 'g12', name: 'Trương Thị Linh',    email: 'linh.truong@healthcare.vn',  phone: '0912 345 234', company: 'HealthCare VN',       photo: null },
]

export default function GoogleContactsModal({ onClose, onImport }: Props) {
  const [step, setStep]       = useState<Step>('signin')
  const [search, setSearch]   = useState('')
  const [selected, setSelected] = useState<Set<string>>(new Set())
  const [account] = useState('tiendangsuper2606@gmail.com')

  const handleSignIn = () => {
    setStep('loading')
    setTimeout(() => setStep('contacts'), 1800)
  }

  const toggle = (id: string) => setSelected((s) => {
    const next = new Set(s)
    next.has(id) ? next.delete(id) : next.add(id)
    return next
  })

  const toggleAll = () => {
    if (selected.size === filtered.length) setSelected(new Set())
    else setSelected(new Set(filtered.map((c) => c.id)))
  }

  const filtered = MOCK_GOOGLE_CONTACTS.filter((c) => {
    const q = search.toLowerCase()
    return !q || c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.company.toLowerCase().includes(q)
  })

  const handleImport = () => {
    const leads: Lead[] = MOCK_GOOGLE_CONTACTS
      .filter((c) => selected.has(c.id))
      .map((c) => ({
        id: `g-${c.id}-${Date.now()}`,
        name: c.name,
        email: c.email,
        phone: c.phone,
        company: c.company,
        source: 'Google Contacts',
        status: 'new' as const,
        value: 0,
        created_at: new Date().toISOString(),
      }))
    onImport(leads)
  }

  return (
    <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg fade-in overflow-hidden">

        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100">
          <div className="flex items-center gap-2.5">
            <svg width="20" height="20" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
              <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
              <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
              <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
              <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
            </svg>
            <h3 className="font-extrabold text-gray-800">Google Contacts</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-xl hover:bg-gray-100 text-gray-400 hover:text-gray-600 transition-colors">
            <X size={18} />
          </button>
        </div>

        {/* Sign-in step */}
        {step === 'signin' && (
          <div className="px-8 py-10 flex flex-col items-center text-center">
            <div className="w-16 h-16 bg-blue-50 rounded-2xl flex items-center justify-center mb-4">
              <Users size={28} className="text-blue-500" />
            </div>
            <h4 className="text-lg font-extrabold text-gray-800 mb-1.5">Kết nối Google Contacts</h4>
            <p className="text-sm text-gray-400 mb-6 max-w-xs">Import danh bạ từ Google để thêm nhanh leads vào CRM của bạn.</p>

            <div className="w-full border border-gray-200 rounded-xl p-3 flex items-center gap-3 mb-5 bg-gray-50/60">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
                {account[0].toUpperCase()}
              </div>
              <div className="text-left min-w-0">
                <p className="text-xs font-bold text-gray-700 truncate">Tài khoản Google</p>
                <p className="text-xs text-gray-400 truncate">{account}</p>
              </div>
            </div>

            <button
              onClick={handleSignIn}
              className="w-full flex items-center justify-center gap-2.5 py-2.5 bg-white border border-gray-200 hover:border-gray-300 rounded-xl text-sm font-bold text-gray-700 hover:bg-gray-50 transition-all shadow-sm"
            >
              <svg width="16" height="16" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg">
                <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" fill="#4285F4"/>
                <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" fill="#34A853"/>
                <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" fill="#FBBC05"/>
                <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" fill="#EA4335"/>
              </svg>
              Đăng nhập với Google
            </button>

            <p className="text-xs text-gray-300 mt-4">Demo mode — dữ liệu mẫu sẽ được hiển thị</p>
          </div>
        )}

        {/* Loading step */}
        {step === 'loading' && (
          <div className="px-8 py-14 flex flex-col items-center text-center">
            <div className="relative w-14 h-14 mb-5">
              <RefreshCw size={28} className="text-blue-500 animate-spin absolute inset-0 m-auto" />
            </div>
            <p className="text-sm font-bold text-gray-700 mb-1">Đang tải danh bạ...</p>
            <p className="text-xs text-gray-400">Đang kết nối với Google Contacts API</p>
          </div>
        )}

        {/* Contacts list step */}
        {step === 'contacts' && (
          <>
            <div className="px-4 pt-4 pb-3 border-b border-gray-100">
              <div className="relative mb-3">
                <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Tìm theo tên, email, công ty..."
                  className="w-full pl-9 pr-4 py-2 border border-gray-200 rounded-xl text-sm focus:outline-none focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
                />
              </div>
              <div className="flex items-center justify-between">
                <button onClick={toggleAll} className="flex items-center gap-1.5 text-xs font-bold text-blue-500 hover:text-blue-700">
                  <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-colors ${selected.size === filtered.length && filtered.length > 0 ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                    {selected.size === filtered.length && filtered.length > 0 && <Check size={10} className="text-white" strokeWidth={3} />}
                  </div>
                  {selected.size === filtered.length && filtered.length > 0 ? 'Bỏ chọn tất cả' : 'Chọn tất cả'}
                </button>
                <span className="text-xs text-gray-400">{filtered.length} liên hệ · {selected.size} đã chọn</span>
              </div>
            </div>

            <div className="overflow-y-auto max-h-72 divide-y divide-gray-50">
              {filtered.map((c) => {
                const isSelected = selected.has(c.id)
                return (
                  <div
                    key={c.id}
                    onClick={() => toggle(c.id)}
                    className={`flex items-center gap-3 px-4 py-3 cursor-pointer transition-colors hover:bg-blue-50/40 ${isSelected ? 'bg-blue-50/60' : ''}`}
                  >
                    <div className={`w-4 h-4 rounded border-2 flex-shrink-0 flex items-center justify-center transition-colors ${isSelected ? 'bg-blue-500 border-blue-500' : 'border-gray-300'}`}>
                      {isSelected && <Check size={10} className="text-white" strokeWidth={3} />}
                    </div>
                    <Avatar name={c.name} id={c.id} size={34} />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-bold text-gray-800 truncate">{c.name}</p>
                      <p className="text-xs text-gray-400 truncate">{c.email}</p>
                    </div>
                    <div className="text-right flex-shrink-0">
                      <p className="text-xs font-semibold text-gray-600 truncate max-w-28">{c.company}</p>
                      <p className="text-xs text-gray-400">{c.phone}</p>
                    </div>
                  </div>
                )
              })}
              {filtered.length === 0 && (
                <div className="text-center py-10 text-gray-300">
                  <p className="text-sm font-medium">Không tìm thấy liên hệ</p>
                </div>
              )}
            </div>

            <div className="flex gap-3 px-4 py-4 border-t border-gray-100 bg-gray-50/50">
              <button onClick={onClose} className="flex-1 py-2.5 border border-gray-200 rounded-xl text-sm font-bold text-gray-500 hover:bg-white transition-colors">
                Hủy
              </button>
              <button
                onClick={handleImport}
                disabled={selected.size === 0}
                className="flex-1 py-2.5 bg-blue-500 text-white rounded-xl text-sm font-bold hover:bg-blue-600 disabled:opacity-40 disabled:cursor-not-allowed transition-colors shadow-sm shadow-blue-200"
              >
                Import {selected.size > 0 ? `${selected.size} ` : ''}Lead{selected.size !== 1 ? 's' : ''}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
