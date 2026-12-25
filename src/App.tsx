import { useState, useEffect } from 'react'
import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import Sidebar from './components/layout/Sidebar'
import Header from './components/layout/Header'
import ToastContainer from './components/ui/Toast'
import Dashboard from './pages/Dashboard'
import Contacts from './pages/Contacts'
import Leads from './pages/Leads'
import Deals from './pages/Deals'
import Activities from './pages/Activities'
import Reports from './pages/Reports'
import Email from './pages/Email'
import Accounts from './pages/Accounts'
import Tasks from './pages/Tasks'
import Calls from './pages/Calls'
import Meetings from './pages/Meetings'
import Feeds from './pages/Feeds'
import Documents from './pages/Documents'

const PAGE_TITLES: Record<string, string> = {
  '/':           'Dashboard',
  '/contacts':   'Contacts',
  '/leads':      'Leads',
  '/deals':      'Deals Pipeline',
  '/activities': 'Activities',
  '/reports':    'Reports & Analytics',
  '/email':      'Campaigns',
  '/accounts':   'Accounts',
  '/tasks':      'Tasks',
  '/calls':      'Calls',
  '/meetings':   'Meetings',
  '/feeds':      'Activity Feed',
  '/documents':  'Documents',
}

function Layout() {
  const isMobile = () => window.innerWidth < 768
  const [sideOpen, setSideOpen] = useState(!isMobile())
  const { pathname } = useLocation()

  // Close sidebar on mobile when route changes
  useEffect(() => {
    if (isMobile()) setSideOpen(false)
  }, [pathname])

  // Sync on resize
  useEffect(() => {
    const onResize = () => {
      if (!isMobile()) setSideOpen(true)
    }
    window.addEventListener('resize', onResize)
    return () => window.removeEventListener('resize', onResize)
  }, [])

  const mobile = isMobile()

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden relative">
      {/* Overlay for mobile */}
      {mobile && sideOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-20"
          onClick={() => setSideOpen(false)}
        />
      )}

      <Sidebar
        open={sideOpen}
        toggle={() => setSideOpen((v) => !v)}
        mobile={mobile}
      />

      <div
        className="flex flex-col flex-1 overflow-hidden transition-all duration-300 min-w-0"
        style={{ marginLeft: mobile ? 0 : sideOpen ? 220 : 64 }}
      >
        <Header title={PAGE_TITLES[pathname] ?? 'CRM Pro'} onMenuClick={() => setSideOpen((v) => !v)} />
        <main className="flex-1 overflow-y-auto">
          <Routes>
            <Route path="/"           element={<Dashboard />} />
            <Route path="/contacts"   element={<Contacts />}  />
            <Route path="/leads"      element={<Leads />}     />
            <Route path="/deals"      element={<Deals />}     />
            <Route path="/activities" element={<Activities />}/>
            <Route path="/reports"    element={<Reports />}   />
            <Route path="/email"      element={<Email />}     />
            <Route path="/accounts"   element={<Accounts />}  />
            <Route path="/tasks"      element={<Tasks />}     />
            <Route path="/calls"      element={<Calls />}     />
            <Route path="/meetings"   element={<Meetings />}  />
            <Route path="/feeds"      element={<Feeds />}     />
            <Route path="/documents"  element={<Documents />} />
          </Routes>
        </main>
      </div>
      <ToastContainer />
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <Layout />
    </BrowserRouter>
  )
}
