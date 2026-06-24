import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import {
  Search, ChevronDown, Bell, Menu, X, ArrowRight,
  User, BookmarkCheck, FileText, LogOut, Briefcase, Building2, Sparkles,
  Code2, TrendingUp, Database, Users, Wallet, Globe2, Rocket, Star,
  GraduationCap, Lightbulb,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import ThemeToggle from './ThemeToggle'

export default function Navbar() {
  const { isLoggedIn, user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [activeDropdown, setActiveDropdown] = useState(null)
  const [profileOpen, setProfileOpen] = useState(false)
  const [searchVal, setSearchVal] = useState('')
  const [scrolled, setScrolled] = useState(false)
  const profileRef = useRef(null)
  const searchRef = useRef(null)
  const timeoutRef = useRef(null)

  useEffect(() => {
    function handleClick(e) {
      if (profileRef.current && !profileRef.current.contains(e.target)) setProfileOpen(false)
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  useEffect(() => { setMobileOpen(false) }, [location.pathname])

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // ⌘K / Ctrl+K focuses the search field.
  useEffect(() => {
    const onKey = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault()
        searchRef.current?.focus()
      }
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [])

  const navItems = [
    { label: 'Jobs', icon: Briefcase, base: '/jobs', children: [
      { name: 'IT Jobs', desc: 'Software & engineering', to: '/jobs?q=react', icon: Code2 },
      { name: 'Sales Jobs', desc: 'Business development', to: '/jobs?q=sales', icon: TrendingUp },
      { name: 'Data Science Jobs', desc: 'AI, ML & analytics', to: '/jobs?q=data+science', icon: Database },
      { name: 'HR Jobs', desc: 'People & culture', to: '/jobs?q=hr', icon: Users },
      { name: 'Finance Jobs', desc: 'Banking & accounts', to: '/jobs?q=finance', icon: Wallet },
    ]},
    { label: 'Companies', icon: Building2, base: '/companies', children: [
      { name: 'Top Companies', desc: 'Most sought-after', to: '/companies', icon: Star },
      { name: 'MNC Companies', desc: 'Global enterprises', to: '/companies', icon: Globe2 },
      { name: 'Startup Companies', desc: 'Fast-growing teams', to: '/companies', icon: Rocket },
      { name: 'Reviews & Ratings', desc: 'Real employee voices', to: '/companies', icon: Building2 },
    ]},
    { label: 'Services', icon: Sparkles, base: null, children: [
      { name: 'Job Alerts', desc: 'Never miss a match', to: '/profile', icon: Bell },
      { name: 'Career Advice', desc: 'Expert guidance', to: '/', icon: Lightbulb },
      { name: 'Skill Assessment', desc: 'Test & certify skills', to: '/', icon: GraduationCap },
    ]},
  ]

  const handleSearch = (e) => {
    e.preventDefault()
    if (searchVal.trim()) navigate(`/jobs?q=${encodeURIComponent(searchVal.trim())}`)
  }

  const handleDropdownEnter = (label) => {
    clearTimeout(timeoutRef.current)
    setActiveDropdown(label)
  }
  const handleDropdownLeave = () => {
    timeoutRef.current = setTimeout(() => setActiveDropdown(null), 150)
  }

  const handleLogout = async () => {
    await logout()
    setProfileOpen(false)
    navigate('/')
  }

  const isItemActive = (item) =>
    (item.base && location.pathname.startsWith(item.base)) || activeDropdown === item.label

  return (
    <nav className={`sticky top-0 z-50 transition-all duration-300 ${scrolled
      ? 'bg-brand-navy/90 backdrop-blur-xl border-b border-cyan-500/15 shadow-lg shadow-black/20'
      : 'bg-brand-navy/70 backdrop-blur-md border-b border-white/5'}`}>
      {/* top accent hairline */}
      <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/40 to-transparent" />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          <div className="flex items-center gap-8">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-2.5 select-none group">
              <div className="relative">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-brand-cyan to-brand-teal flex items-center justify-center shadow-lg shadow-brand-cyan/30 transition-all duration-300 group-hover:scale-105 group-hover:shadow-brand-cyan/50">
                  <Briefcase size={18} className="text-brand-navy" strokeWidth={2.5} />
                </div>
                <div className="absolute inset-0 rounded-xl bg-brand-cyan/40 blur-lg opacity-40 group-hover:opacity-70 transition-opacity -z-10" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-xl font-black tracking-tight">
                  <span className="text-brand-cyan group-hover:text-brand-teal transition-colors">Naukri</span>
                  <span className="text-white">Vault</span>
                </span>
                <span className="text-[9px] font-semibold tracking-[0.22em] text-gray-500 uppercase mt-0.5">Find your future</span>
              </div>
            </Link>

            {/* Desktop nav with dropdowns */}
            <div className="hidden md:flex items-center gap-1">
              {navItems.map(item => {
                const active = isItemActive(item)
                const Icon = item.icon
                return (
                  <div key={item.label} className="relative"
                       onMouseEnter={() => handleDropdownEnter(item.label)}
                       onMouseLeave={handleDropdownLeave}>
                    <button className={`relative flex items-center gap-1.5 px-4 py-2 text-base rounded-lg transition-all duration-200 ${
                      active ? 'text-brand-cyan' : 'text-gray-400 hover:text-brand-cyan hover:bg-white/5'}`}>
                      <Icon size={15} className="opacity-70" />
                      {item.label}
                      <ChevronDown size={14} className={`opacity-50 transition-transform duration-200 ${activeDropdown === item.label ? 'rotate-180' : ''}`} />
                      {/* animated underline */}
                      <span className={`absolute -bottom-px left-1/2 -translate-x-1/2 h-0.5 rounded-full bg-gradient-to-r from-brand-cyan to-brand-teal transition-all duration-300 ${
                        active ? 'w-2/3 opacity-100' : 'w-0 opacity-0'}`} />
                    </button>

                    {activeDropdown === item.label && (
                      <div className="absolute top-full left-0 mt-2 w-72 bg-brand-card/95 backdrop-blur-xl border border-cyan-500/15 rounded-2xl shadow-2xl shadow-black/40 p-2 z-50 animate-slideDown overflow-hidden"
                           onMouseEnter={() => handleDropdownEnter(item.label)}
                           onMouseLeave={handleDropdownLeave}>
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/50 to-transparent" />
                        {item.children.map(child => {
                          const CIcon = child.icon
                          return (
                            <Link key={child.name} to={child.to}
                              className="group/item flex items-center gap-3 px-3 py-2.5 rounded-xl hover:bg-brand-cyan/10 transition-colors">
                              <span className="flex-shrink-0 w-9 h-9 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-gray-400 group-hover/item:text-brand-cyan group-hover/item:border-brand-cyan/30 group-hover/item:bg-brand-cyan/10 transition-all">
                                <CIcon size={16} />
                              </span>
                              <span className="min-w-0">
                                <span className="block text-sm font-medium text-gray-200 group-hover/item:text-brand-cyan transition-colors">{child.name}</span>
                                <span className="block text-xs text-gray-500 truncate">{child.desc}</span>
                              </span>
                              <ArrowRight size={14} className="ml-auto text-gray-600 opacity-0 -translate-x-1 group-hover/item:opacity-100 group-hover/item:translate-x-0 group-hover/item:text-brand-cyan transition-all" />
                            </Link>
                          )
                        })}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Search */}
            <form onSubmit={handleSearch} className="hidden lg:flex items-center bg-white/5 border border-white/10 rounded-xl px-3 py-2 gap-2 w-64 focus-within:border-brand-cyan/40 focus-within:bg-white/10 focus-within:shadow-lg focus-within:shadow-brand-cyan/10 transition-all">
              <Search size={15} className="text-gray-500" />
              <input ref={searchRef} type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)}
                     className="flex-1 bg-transparent text-sm text-gray-300 outline-none placeholder-gray-500"
                     placeholder="Search jobs, skills..." />
              <button type="submit" aria-label="Search"
                      className="flex items-center justify-center w-7 h-7 rounded-lg bg-brand-cyan/10 text-brand-cyan hover:bg-brand-cyan hover:text-brand-navy transition-colors">
                <Search size={14} />
              </button>
            </form>

            <ThemeToggle />

            <div className="hidden md:flex items-center gap-2">
              {isLoggedIn ? (
                <>
                  <Link to="/profile" className="relative text-gray-400 hover:text-brand-cyan p-2.5 rounded-lg hover:bg-white/5 transition-colors">
                    <Bell size={18} />
                    <span className="absolute top-2 right-2 w-2 h-2 bg-brand-cyan rounded-full ring-2 ring-brand-navy" />
                  </Link>
                  <div className="relative" ref={profileRef}>
                    <button onClick={() => setProfileOpen(!profileOpen)}
                            className="flex items-center gap-2 px-1.5 py-1.5 rounded-full hover:bg-white/5 transition-colors">
                      <div className="w-8 h-8 bg-gradient-to-br from-brand-cyan to-brand-blue rounded-full flex items-center justify-center text-white text-xs font-bold ring-2 ring-brand-cyan/20">
                        {user?.name?.charAt(0) || 'U'}
                      </div>
                      <ChevronDown size={13} className={`text-gray-500 transition-transform ${profileOpen ? 'rotate-180' : ''}`} />
                    </button>
                    {profileOpen && (
                      <div className="absolute top-full right-0 mt-2 w-60 bg-brand-card/95 backdrop-blur-xl border border-cyan-500/15 rounded-2xl shadow-2xl shadow-black/40 py-2 z-50 animate-slideDown overflow-hidden">
                        <div className="absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-brand-cyan/50 to-transparent" />
                        <div className="flex items-center gap-3 px-4 py-3 border-b border-white/5">
                          <div className="w-10 h-10 bg-gradient-to-br from-brand-cyan to-brand-blue rounded-full flex items-center justify-center text-white text-sm font-bold">
                            {user?.name?.charAt(0) || 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="text-sm font-semibold text-white truncate">{user?.name}</p>
                            <p className="text-xs text-gray-500 truncate">{user?.email}</p>
                          </div>
                        </div>
                        <div className="py-1">
                          <Link to="/profile" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                            <User size={15} /> My Profile
                          </Link>
                          <Link to="/profile" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                            <FileText size={15} /> My Applications
                          </Link>
                          <Link to="/profile" onClick={() => setProfileOpen(false)}
                                className="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">
                            <BookmarkCheck size={15} /> Saved Jobs
                          </Link>
                        </div>
                        <div className="border-t border-white/5 mt-1 pt-1">
                          <button onClick={handleLogout}
                                  className="flex items-center gap-3 px-4 py-2.5 text-sm text-red-400 hover:bg-red-500/10 w-full text-left transition-colors">
                            <LogOut size={15} /> Sign Out
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </>
              ) : (
                <>
                  <Link to="/login"
                        className="px-5 py-2 text-sm font-medium text-gray-300 hover:text-white border border-white/10 rounded-full hover:border-white/25 hover:bg-white/5 transition-all">
                    Login
                  </Link>
                  <Link to="/register"
                        className="group relative overflow-hidden px-5 py-2 text-sm font-semibold text-brand-navy rounded-full shadow-lg shadow-brand-cyan/20 hover:shadow-brand-cyan/40 transition-all">
                    <span className="absolute inset-0 bg-gradient-to-r from-brand-cyan to-brand-teal" />
                    <span className="absolute inset-0 bg-gradient-to-r from-brand-teal to-brand-cyan opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                    <span className="relative">Register</span>
                  </Link>
                  {/* <Link to="/recruiter" */}
                   <Link to="/login"
                        className="flex items-center gap-1.5 px-4 py-2 text-sm font-medium text-gray-300 hover:text-brand-cyan border border-white/10 rounded-full hover:border-brand-cyan/30 hover:bg-brand-cyan/5 transition-all">
                    <Briefcase size={14} /> Recruiters
                  </Link>
                </>
              )}
            </div>

            <button className="md:hidden p-2 text-gray-400 hover:text-white rounded-lg hover:bg-white/5 transition-colors"
                    onClick={() => setMobileOpen(!mobileOpen)}>
              {mobileOpen ? <X size={20} /> : <Menu size={20} />}
            </button>
          </div>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <div className="md:hidden border-t border-white/5 py-4 space-y-1 animate-slideDown">
            <form onSubmit={handleSearch} className="flex items-center bg-white/5 border border-white/10 rounded-xl px-3 py-2.5 gap-2 mb-3 focus-within:border-brand-cyan/40 transition-colors">
              <Search size={16} className="text-gray-500" />
              <input type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)}
                     className="flex-1 bg-transparent text-sm text-gray-300 outline-none placeholder-gray-500" placeholder="Search jobs..." />
            </form>
            {navItems.map(item => {
              const Icon = item.icon
              return (
                <div key={item.label}>
                  <p className="flex items-center gap-2 px-3 py-2 text-sm font-semibold text-gray-300">
                    <Icon size={15} className="text-brand-cyan" /> {item.label}
                  </p>
                  {item.children.map(child => (
                    <Link key={child.name} to={child.to}
                          className="block px-6 py-2 text-sm text-gray-500 hover:text-brand-cyan hover:bg-white/5 rounded-lg transition-colors">
                      {child.name}
                    </Link>
                  ))}
                </div>
              )
            })}
            <div className="grid grid-cols-2 gap-2 mt-3 pt-3 border-t border-white/5">
              {isLoggedIn ? (
                <>
                  <Link to="/profile" className="py-2.5 text-center text-sm font-medium text-brand-cyan border border-brand-cyan/30 rounded-lg">Profile</Link>
                  <button onClick={handleLogout} className="py-2.5 text-sm font-medium text-white bg-red-500/80 rounded-lg">Sign Out</button>
                </>
              ) : (
                <>
                  <Link to="/login" className="py-2.5 text-center text-sm font-medium text-brand-cyan border border-brand-cyan/30 rounded-lg">Login</Link>
                  <Link to="/register" className="py-2.5 text-center text-sm font-semibold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-lg">Register</Link>
                  <Link to="/recruiter" className="col-span-2 flex items-center justify-center gap-1.5 py-2.5 text-center text-sm font-medium text-gray-300 border border-white/10 rounded-lg hover:border-brand-cyan/30 hover:text-brand-cyan transition-colors">
                    <Briefcase size={14} /> For Recruiters
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
