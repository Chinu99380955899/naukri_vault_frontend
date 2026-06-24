import { useState, useRef, useEffect } from 'react'
import { Link, NavLink, Outlet, useNavigate, useLocation, Navigate } from 'react-router-dom'
import {
  LayoutDashboard, Briefcase, Users, PlusCircle, Search, Settings,
  Bell, ChevronDown, LogOut, Menu, Building2, Sparkles, ArrowUpRight,
} from 'lucide-react'
import { useRecruiter } from '../../context/RecruiterContext'
import ThemeToggle from '../ThemeToggle'

const NAV = [
  { to: '/recruiter/dashboard',  label: 'Dashboard',      icon: LayoutDashboard, end: true },
  { to: '/recruiter/post-job',   label: 'Post a Job',     icon: PlusCircle },
  { to: '/recruiter/jobs',       label: 'Manage Jobs',    icon: Briefcase },
  { to: '/recruiter/applicants', label: 'Applicants',     icon: Users },
  { to: '/recruiter/candidates', label: 'Find Candidates',icon: Search },
  { to: '/recruiter/settings',   label: 'Settings',       icon: Settings },
]

function SidebarContent({ recruiter, onNavigate }) {
  return (
    <div className="flex flex-col h-full">
      {/* Brand */}
      <Link to="/recruiter/dashboard" onClick={onNavigate} className="flex items-center gap-2.5 px-5 h-16 border-b border-white/5 shrink-0">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-brand-cyan flex items-center justify-center shadow-lg shadow-violet-500/20">
          <Briefcase size={18} className="text-white" strokeWidth={2.5} />
        </div>
        <div className="flex flex-col leading-none">
          <span className="text-base font-black tracking-tight">
            <span className="text-brand-cyan">Naukri</span><span className="text-white">Vault</span>
          </span>
          <span className="text-[9px] font-semibold tracking-[0.2em] text-violet-400 uppercase mt-0.5">Recruiter</span>
        </div>
      </Link>

      {/* Nav */}
      <nav className="flex-1 overflow-y-auto no-scrollbar py-4 px-3 space-y-1">
        {NAV.map(({ to, label, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end} onClick={onNavigate}
            className={({ isActive }) => `group flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13.5px] font-medium transition-all ${
              isActive
                ? 'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20'
                : 'text-gray-400 hover:text-brand-cyan hover:bg-white/5 border border-transparent'
            }`}>
            <Icon size={17} />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      {/* Plan card */}
      <div className="p-3 shrink-0">
        <div className="rounded-2xl bg-gradient-to-br from-brand-dark to-brand-card border border-white/5 p-4">
          <div className="flex items-center gap-2 mb-1.5">
            <Sparkles size={15} className="text-violet-400" />
            <span className="text-[12px] font-bold text-white">{recruiter?.plan || 'Starter'} Plan</span>
          </div>
          <p className="text-[11px] text-gray-500 mb-3">{recruiter?.credits ?? 0} resume credits left</p>
          <Link to="/recruiter/settings" onClick={onNavigate}
            className="flex items-center justify-center gap-1.5 w-full py-2 text-[11.5px] font-bold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">
            Upgrade <ArrowUpRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  )
}

export default function RecruiterLayout() {
  const { recruiter, isRecruiterLoggedIn, loading, logout } = useRecruiter()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [profileOpen, setProfileOpen] = useState(false)
  const profileRef = useRef(null)

  useEffect(() => {
    const h = e => { if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  if (loading) {
    return (
      <div className="min-h-screen bg-brand-mist flex items-center justify-center">
        <div className="relative w-12 h-12">
          <div className="absolute inset-0 rounded-full border-4 border-white/5" />
          <div className="absolute inset-0 rounded-full border-4 border-transparent border-t-brand-cyan animate-spin" />
        </div>
      </div>
    )
  }

  if (!isRecruiterLoggedIn) {
    return <Navigate to="/recruiter/login" replace state={{ from: location.pathname }} />
  }

  const handleLogout = async () => {
    await logout()
    setProfileOpen(false)
    navigate('/recruiter')
  }

  const pageTitle = NAV.find(n => location.pathname.startsWith(n.to) && n.to !== '/recruiter/dashboard')?.label
    || (location.pathname.startsWith('/recruiter/dashboard') ? 'Dashboard' : 'Recruiter')

  return (
    <div className="min-h-screen bg-brand-mist bg-mesh">
      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed inset-y-0 left-0 w-64 bg-brand-navy/80 backdrop-blur-xl border-r border-white/5 z-40">
        <SidebarContent recruiter={recruiter} />
      </aside>

      {/* Mobile drawer */}
      {mobileOpen && (
        <>
          <div className="lg:hidden fixed inset-0 bg-black/60 backdrop-blur-sm z-40" onClick={() => setMobileOpen(false)} />
          <aside className="lg:hidden fixed inset-y-0 left-0 w-64 bg-brand-navy border-r border-white/10 z-50 animate-slide-right">
            <SidebarContent recruiter={recruiter} onNavigate={() => setMobileOpen(false)} />
          </aside>
        </>
      )}

      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Topbar */}
        <header className="sticky top-0 z-30 h-16 bg-brand-navy/80 backdrop-blur-xl border-b border-white/5 flex items-center justify-between px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <button onClick={() => setMobileOpen(true)} className="lg:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors">
              <Menu size={20} />
            </button>
            <div>
              <h1 className="text-[15px] font-black text-white leading-tight">{pageTitle}</h1>
              <p className="text-[11px] text-gray-500 hidden sm:block">{recruiter?.company}</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <Link to="/recruiter/post-job" className="hidden sm:flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-bold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">
              <PlusCircle size={15} /> Post Job
            </Link>
            <button className="relative text-gray-400 hover:text-brand-cyan p-2.5 rounded-lg hover:bg-white/5 transition-colors">
              <Bell size={18} />
              <span className="absolute top-2 right-2 w-2 h-2 bg-brand-cyan rounded-full ring-2 ring-brand-navy" />
            </button>
            <ThemeToggle />

            <div className="relative" ref={profileRef}>
              <button onClick={() => setProfileOpen(v => !v)} className="flex items-center gap-2 px-1.5 py-1.5 rounded-full hover:bg-white/5 transition-colors">
                <div className={`w-8 h-8 ${recruiter?.color || 'bg-brand-cyan'} rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-brand-cyan/20`}>
                  {recruiter?.initials || recruiter?.name?.charAt(0) || 'R'}
                </div>
                <ChevronDown size={13} className={`text-gray-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
              </button>
              {profileOpen && (
                <div className="absolute top-full right-0 mt-2 w-60 bg-brand-card/95 backdrop-blur-xl border border-cyan-500/15 rounded-2xl shadow-2xl shadow-black/40 py-2 z-50 animate-slideDown overflow-hidden">
                  <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/50 to-transparent" />
                  <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
                    <div className={`w-10 h-10 ${recruiter?.color || 'bg-brand-cyan'} rounded-full flex items-center justify-center text-white text-sm font-bold`}>
                      {recruiter?.initials || 'R'}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-white truncate">{recruiter?.name}</p>
                      <p className="text-xs text-gray-500 truncate">{recruiter?.role}</p>
                    </div>
                  </div>
                  <div className="py-1">
                    <Link to="/recruiter/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                      <Building2 size={15} /> Company Profile
                    </Link>
                    <Link to="/recruiter/settings" onClick={() => setProfileOpen(false)} className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                      <Settings size={15} /> Settings
                    </Link>
                  </div>
                  <div className="border-t border-white/5 mt-1 pt-1">
                    <button onClick={handleLogout} className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full text-left transition-colors">
                      <LogOut size={15} /> Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 sm:px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
