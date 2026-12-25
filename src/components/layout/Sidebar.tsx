import { NavLink } from 'react-router-dom'
import {
  LayoutDashboard, Users, Star, DollarSign,
  Activity, BarChart2, X, Building2, Megaphone,
  CheckSquare, Phone, CalendarDays, Rss, FolderOpen,
} from 'lucide-react'

const NAV = [
  { to: '/',           label: 'Dashboard',   Icon: LayoutDashboard },
  { to: '/contacts',   label: 'Contacts',    Icon: Users           },
  { to: '/accounts',   label: 'Accounts',    Icon: Building2       },
  { to: '/leads',      label: 'Leads',       Icon: Star            },
  { to: '/deals',      label: 'Deals',       Icon: DollarSign      },
  { to: '/activities', label: 'Activities',  Icon: Activity        },
  { to: '/tasks',      label: 'Tasks',       Icon: CheckSquare     },
  { to: '/calls',      label: 'Calls',       Icon: Phone           },
  { to: '/meetings',   label: 'Meetings',    Icon: CalendarDays    },
  { to: '/feeds',      label: 'Feed',        Icon: Rss             },
  { to: '/documents',  label: 'Documents',   Icon: FolderOpen      },
  { to: '/email',      label: 'Campaigns',   Icon: Megaphone       },
  { to: '/reports',    label: 'Reports',     Icon: BarChart2       },
]

interface Props {
  open: boolean
  toggle: () => void
  mobile: boolean
}

export default function Sidebar({ open, toggle, mobile }: Props) {
  const sideWidth = open ? 220 : 64

  return (
    <aside
      style={{
        width: sideWidth,
        minWidth: sideWidth,
        transition: 'width .3s, min-width .3s, transform .3s',
        transform: mobile && !open ? 'translateX(-100%)' : 'translateX(0)',
        position: mobile ? 'fixed' : 'fixed',
        zIndex: 30,
      }}
      className="left-0 top-0 h-screen bg-slate-900 flex flex-col overflow-hidden"
    >
      {/* Logo row */}
      <div className="flex items-center justify-between gap-3 px-4 py-5 border-b border-slate-700/60">
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center flex-shrink-0 shadow-lg">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="white">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
          </div>
          {open && <span className="text-white font-extrabold text-lg tracking-tight whitespace-nowrap">CRM Pro</span>}
        </div>
        {/* Close button on mobile */}
        {mobile && open && (
          <button onClick={toggle} className="text-slate-400 hover:text-white p-1 rounded-lg hover:bg-slate-800 transition-colors flex-shrink-0">
            <X size={18} />
          </button>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 px-2 py-4 space-y-0.5 overflow-y-auto">
        {NAV.map(({ to, label, Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            title={!open ? label : undefined}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-all duration-200 ${
                isActive
                  ? 'bg-blue-500 text-white shadow-md shadow-blue-500/30'
                  : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
              }`
            }
          >
            <Icon size={18} className="flex-shrink-0" />
            {open && <span className="text-sm font-semibold whitespace-nowrap">{label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* User */}
      <div className="px-2 py-3 border-t border-slate-700/60">
        <div className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-slate-800 cursor-pointer transition-colors">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-blue-400 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            TD
          </div>
          {open && (
            <div className="min-w-0">
              <p className="text-white text-xs font-bold truncate">Tiến Đặng</p>
              <p className="text-slate-400 text-xs truncate">Sales Manager</p>
            </div>
          )}
        </div>
      </div>
    </aside>
  )
}
