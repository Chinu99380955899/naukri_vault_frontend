import { useState, useMemo, useEffect, useCallback, useRef } from 'react'
import { Link, useSearchParams, useNavigate } from 'react-router-dom'
import {
  Search, MapPin, Briefcase, Star, X, ChevronDown, ChevronUp,
  Building2, Bell, Bookmark, BookmarkCheck,
  IndianRupee, Zap, CheckCircle2, TrendingUp, Clock,
  SlidersHorizontal, Award, ArrowRight, Filter,
  Monitor, Home, Wifi, Loader2
} from 'lucide-react'
import { fetchJobs, toggleSaveJob } from '../services/api'
import { SALARY_RANGES, DEPARTMENTS, LOCATIONS_LIST } from '../data/mockData'
import { SkeletonCard } from '../components/LoadingSpinner'
import { useAuth } from '../context/AuthContext'

const WORK_MODES = [
  { label:'Work from office', count:72316, icon:Monitor },
  { label:'Hybrid',           count:18432, icon:Home    },
  { label:'Remote',           count:14891, icon:Wifi    },
]

function StarRating({ rating, size = 12 }) {
  return (
    <div className="flex items-center gap-0.5">
      {[1,2,3,4,5].map(s => <Star key={s} size={size} className={s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />)}
      <span className="text-xs font-semibold text-gray-400 ml-1">{rating}</span>
    </div>
  )
}

function WorkModeBadge({ mode }) {
  const map = { 'Remote':'bg-green-500/10 text-green-400 border-green-500/20','Hybrid':'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20','Work from office':'bg-orange-500/10 text-orange-400 border-orange-500/20' }
  return <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${map[mode] || 'bg-white/5 text-gray-400 border-white/10'}`}>{mode}</span>
}

function FilterDropdown({ label, children, activeCount }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const handleClick = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)}
              className={`flex items-center gap-1.5 px-4 py-2 text-[12.5px] font-semibold rounded-full border transition-all duration-150 whitespace-nowrap
                ${activeCount > 0
                  ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20'
                  : 'bg-white/5 text-gray-400 border-white/10 hover:border-brand-cyan/20 hover:text-brand-cyan'}`}>
        {label}
        {activeCount > 0 && <span className="w-4 h-4 bg-brand-cyan text-brand-navy text-[9px] font-bold rounded-full flex items-center justify-center">{activeCount}</span>}
        <ChevronDown size={13} className={`transition-transform duration-200 ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-2 w-64 glass-card rounded-2xl shadow-2xl shadow-black/40 z-50 py-2 max-h-72 overflow-y-auto animate-slideDown">
          {children}
        </div>
      )}
    </div>
  )
}

function HorizontalFilterBar({ selectedSalaries, toggleSalary, selectedWorkModes, toggleWorkMode, selectedDepts, toggleDept, selectedLocs, toggleLoc, expRange, setExpRange, onClearAll }) {
  const Checkbox = ({ checked, onClick, label, sub }) => (
    <label className="flex items-center justify-between cursor-pointer group px-4 py-2 hover:bg-brand-cyan/5 transition-colors" onClick={onClick}>
      <div className="flex items-center gap-2.5">
        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-150 shrink-0 ${checked ? 'bg-brand-cyan border-brand-cyan' : 'border-gray-600 group-hover:border-brand-cyan/50'}`}>
          {checked && <CheckCircle2 size={10} className="text-brand-navy fill-brand-navy" />}
        </div>
        <span className={`text-[12px] transition-colors ${checked ? 'text-brand-cyan font-semibold' : 'text-gray-400 group-hover:text-gray-300'}`}>{label}</span>
      </div>
      {sub && <span className="text-[11px] text-gray-500 font-medium bg-white/5 px-1.5 py-0.5 rounded">{sub}</span>}
    </label>
  )

  const totalActive = selectedSalaries.size + selectedWorkModes.size + selectedDepts.size + selectedLocs.size + (expRange[0] > 0 || expRange[1] < 15 ? 1 : 0)

  return (
    <nav className="bg-brand-navy/80 backdrop-blur-xl border-b border-white/5 sticky top-[112px] z-20" aria-label="Job filters">
      <div className="max-w-[1400px] mx-auto px-4 py-2.5">
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
          <div className="flex items-center gap-1.5 text-gray-500 text-[12px] font-medium shrink-0 mr-1">
            <SlidersHorizontal size={14} className="text-brand-cyan" />
            Filters
          </div>

          <FilterDropdown label="Work Mode" activeCount={selectedWorkModes.size}>
            {WORK_MODES.map(({ label, count, icon: Icon }) => (
              <Checkbox key={label} checked={selectedWorkModes.has(label)} onClick={() => toggleWorkMode(label)}
                        label={<span className="flex items-center gap-1.5"><Icon size={13} className="text-gray-500" />{label}</span>}
                        sub={count.toLocaleString()} />
            ))}
          </FilterDropdown>

          <FilterDropdown label="Experience" activeCount={expRange[0] > 0 || expRange[1] < 15 ? 1 : 0}>
            <div className="px-4 py-3">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] text-gray-500">0 yrs</span>
                <span className="text-[12px] font-bold text-brand-cyan">{expRange[0]}-{expRange[1]} yrs</span>
                <span className="text-[11px] text-gray-500">30 yrs</span>
              </div>
              <div className="relative h-5 flex items-center">
                <div className="absolute w-full h-1.5 rounded-full bg-white/5" />
                <div className="absolute h-1.5 rounded-full bg-brand-cyan" style={{ left:`${(expRange[0]/30)*100}%`, right:`${100-(expRange[1]/30)*100}%` }} />
                <input type="range" min={0} max={30} value={expRange[0]}
                       onChange={e => setExpRange([Math.min(+e.target.value, expRange[1]-1), expRange[1]])}
                       className="absolute w-full h-1.5 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-cyan [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-dark [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
                <input type="range" min={0} max={30} value={expRange[1]}
                       onChange={e => setExpRange([expRange[0], Math.max(+e.target.value, expRange[0]+1)])}
                       className="absolute w-full h-1.5 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-cyan [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-dark [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
              </div>
            </div>
          </FilterDropdown>

          <FilterDropdown label="Salary" activeCount={selectedSalaries.size}>
            {SALARY_RANGES.map(({ label }) => <Checkbox key={label} checked={selectedSalaries.has(label)} onClick={() => toggleSalary(label)} label={label} />)}
          </FilterDropdown>

          <FilterDropdown label="Department" activeCount={selectedDepts.size}>
            {DEPARTMENTS.map(({ label, count }) => <Checkbox key={label} checked={selectedDepts.has(label)} onClick={() => toggleDept(label)} label={label} sub={count.toLocaleString()} />)}
          </FilterDropdown>

          <FilterDropdown label="Location" activeCount={selectedLocs.size}>
            {LOCATIONS_LIST.map(({ label, count }) => <Checkbox key={label} checked={selectedLocs.has(label)} onClick={() => toggleLoc(label)} label={label} sub={count.toLocaleString()} />)}
          </FilterDropdown>

          {totalActive > 0 && (
            <button onClick={onClearAll} className="text-[11px] font-semibold text-brand-cyan hover:text-brand-teal shrink-0 ml-1 transition-colors">Clear all</button>
          )}
        </div>
      </div>
    </nav>
  )
}

function MobileFilterPanel({ selectedSalaries, toggleSalary, selectedWorkModes, toggleWorkMode, selectedDepts, toggleDept, selectedLocs, toggleLoc, expRange, setExpRange, onClearAll }) {
  const Checkbox = ({ checked, onClick, label, sub }) => (
    <label className="flex items-center justify-between cursor-pointer group" onClick={onClick}>
      <div className="flex items-center gap-2.5">
        <div className={`w-4 h-4 rounded border-2 flex items-center justify-center transition-all duration-150 shrink-0 ${checked ? 'bg-brand-cyan border-brand-cyan' : 'border-gray-600 group-hover:border-brand-cyan/50'}`}>
          {checked && <CheckCircle2 size={10} className="text-brand-navy fill-brand-navy" />}
        </div>
        <span className={`text-[12px] transition-colors ${checked ? 'text-brand-cyan font-semibold' : 'text-gray-400 group-hover:text-gray-300'}`}>{label}</span>
      </div>
      {sub && <span className="text-[11px] text-gray-500 font-medium bg-white/5 px-1.5 py-0.5 rounded">{sub}</span>}
    </label>
  )

  const AccordionSection = ({ title, defaultOpen = false, children, count }) => {
    const [open, setOpen] = useState(defaultOpen)
    return (
      <div className="border-b border-white/5 last:border-0">
        <button onClick={() => setOpen(v => !v)} className="w-full flex items-center justify-between py-3.5 px-4 hover:bg-white/[0.02] transition-colors group">
          <div className="flex items-center gap-2">
            <span className="text-[13px] font-bold text-gray-300 group-hover:text-brand-cyan transition-colors">{title}</span>
            {count != null && <span className="text-[10px] bg-brand-cyan/10 text-brand-cyan font-bold px-1.5 py-0.5 rounded-full">{count}</span>}
          </div>
          {open ? <ChevronUp size={15} className="text-gray-500" /> : <ChevronDown size={15} className="text-gray-500" />}
        </button>
        {open && <div className="px-4 pb-4">{children}</div>}
      </div>
    )
  }

  return (
    <aside className="w-full glass-card rounded-2xl h-fit overflow-hidden">
      <div className="flex items-center justify-between px-4 py-3.5 border-b border-white/5 bg-white/[0.02]">
        <div className="flex items-center gap-2"><SlidersHorizontal size={15} className="text-brand-cyan" /><span className="text-[13px] font-bold text-gray-300">All Filters</span></div>
        <button onClick={onClearAll} className="text-[11px] font-semibold text-brand-cyan hover:text-brand-teal transition-colors">Clear all</button>
      </div>

      <AccordionSection title="Work Mode" defaultOpen>
        <div className="space-y-2.5">
          {WORK_MODES.map(({ label, count, icon: Icon }) => (
            <div key={label} className="flex items-center justify-between">
              <Checkbox checked={selectedWorkModes.has(label)} onClick={() => toggleWorkMode(label)} label={<><Icon size={13} className="text-gray-500 inline mr-1.5" />{label}</>} />
              <span className="text-[11px] text-gray-500 font-medium bg-white/5 px-1.5 py-0.5 rounded">{count.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </AccordionSection>

      <AccordionSection title="Experience" defaultOpen>
        <div>
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] text-gray-500">0 yrs</span>
            <span className="text-[12px] font-bold text-brand-cyan">{expRange[0]}-{expRange[1]} yrs</span>
            <span className="text-[11px] text-gray-500">30 yrs</span>
          </div>
          <div className="relative h-5 flex items-center">
            <div className="absolute w-full h-1.5 rounded-full bg-white/5" />
            <div className="absolute h-1.5 rounded-full bg-brand-cyan" style={{ left:`${(expRange[0]/30)*100}%`, right:`${100-(expRange[1]/30)*100}%` }} />
            <input type="range" min={0} max={30} value={expRange[0]}
                   onChange={e => setExpRange([Math.min(+e.target.value, expRange[1]-1), expRange[1]])}
                   className="absolute w-full h-1.5 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-cyan [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-dark [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
            <input type="range" min={0} max={30} value={expRange[1]}
                   onChange={e => setExpRange([expRange[0], Math.max(+e.target.value, expRange[0]+1)])}
                   className="absolute w-full h-1.5 appearance-none bg-transparent cursor-pointer [&::-webkit-slider-thumb]:appearance-none [&::-webkit-slider-thumb]:w-4 [&::-webkit-slider-thumb]:h-4 [&::-webkit-slider-thumb]:rounded-full [&::-webkit-slider-thumb]:bg-brand-cyan [&::-webkit-slider-thumb]:border-2 [&::-webkit-slider-thumb]:border-brand-dark [&::-webkit-slider-thumb]:shadow-[0_0_8px_rgba(6,182,212,0.4)]" />
          </div>
        </div>
      </AccordionSection>

      <AccordionSection title="Salary" defaultOpen count={selectedSalaries.size || null}>
        <div className="space-y-2.5">
          {SALARY_RANGES.map(({ label }) => <Checkbox key={label} checked={selectedSalaries.has(label)} onClick={() => toggleSalary(label)} label={label} />)}
        </div>
      </AccordionSection>

      <AccordionSection title="Department">
        <div className="space-y-2.5">
          {DEPARTMENTS.map(({ label, count }) => <Checkbox key={label} checked={selectedDepts.has(label)} onClick={() => toggleDept(label)} label={label} sub={count.toLocaleString()} />)}
        </div>
      </AccordionSection>

      <AccordionSection title="Location">
        <div className="space-y-2.5">
          {LOCATIONS_LIST.map(({ label, count }) => <Checkbox key={label} checked={selectedLocs.has(label)} onClick={() => toggleLoc(label)} label={label} sub={count.toLocaleString()} />)}
        </div>
      </AccordionSection>
    </aside>
  )
}

function JobCard({ job }) {
  const { isLoggedIn } = useAuth()
  const [saved, setSaved] = useState(job.saved)
  const [hovered, setHovered] = useState(false)

  const handleSave = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    setSaved(v => !v)
    if (isLoggedIn) {
      try { await toggleSaveJob(job.id) } catch {}
    }
  }

  return (
    <Link to={`/job/${job.id}`}
          onMouseEnter={() => setHovered(true)} onMouseLeave={() => setHovered(false)}
          className={`block glass-card rounded-2xl transition-all duration-300 ${hovered ? 'border-brand-cyan/20 shadow-lg shadow-brand-cyan/5 -translate-y-0.5' : ''}`}>
      <article className="p-5">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-start gap-3">
            <div className={`${job.color} w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-lg`}>{job.initials}</div>
            <div>
              <span className={`text-[15px] font-bold leading-tight transition-colors duration-150 block ${hovered ? 'text-brand-cyan' : 'text-gray-200'}`}>{job.title}</span>
              <div className="flex items-center gap-2 mt-0.5 flex-wrap">
                <span className="text-[13px] text-gray-400 font-medium">{job.company}</span>
                <StarRating rating={job.rating} />
                <span className="text-[11px] text-gray-500">({job.reviews?.toLocaleString()} reviews)</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col items-end gap-1.5 shrink-0 ml-2">
            {job.isNew && <span className="text-[10px] font-bold bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full flex items-center gap-1 border border-green-500/20"><Zap size={9} className="fill-green-400" /> NEW</span>}
            {job.isHot && <span className="text-[10px] font-bold bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/20">HOT</span>}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 mb-3">
          <div className="flex items-center gap-1.5 text-[12px] text-gray-500"><Briefcase size={13} className="text-gray-500" /><span className="font-medium">{job.experience}</span></div>
          <div className="flex items-center gap-1.5 text-[12px] text-gray-500"><IndianRupee size={13} className="text-gray-500" /><span className="font-medium">{job.salaryDisplay}</span></div>
          <div className="flex items-center gap-1.5 text-[12px] text-gray-500"><MapPin size={13} className="text-gray-500" /><span className="font-medium">{job.location}</span></div>
          <WorkModeBadge mode={job.workMode} />
        </div>

        <p className="text-[12px] text-gray-500 leading-relaxed line-clamp-2 mb-3">{job.description}</p>

        <div className="flex flex-wrap gap-1.5 mb-4">
          {job.tags.map(tag => <span key={tag} className="px-2.5 py-0.5 bg-white/5 hover:bg-brand-cyan/10 hover:text-brand-cyan text-gray-400 text-[11px] font-semibold rounded-full transition-colors duration-150 border border-white/5">{tag}</span>)}
        </div>

        <div className="flex items-center justify-between pt-3 border-t border-white/5">
          <div className="flex items-center gap-1.5 text-[11px] text-gray-500"><Clock size={12} /><span>{job.postedDays === 1 ? '1 day ago' : `${job.postedDays} days ago`}</span></div>
          <div className="flex items-center gap-2">
            <span className="px-4 py-1.5 text-[12px] font-semibold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all duration-150">Apply Now</span>
            <button onClick={handleSave}
                    className={`w-7 h-7 rounded-full flex items-center justify-center transition-all duration-150 border ${saved ? 'bg-brand-cyan/10 border-brand-cyan/20 text-brand-cyan' : 'bg-white/5 border-white/10 text-gray-500 hover:border-brand-cyan/20 hover:text-brand-cyan'}`}>
              {saved ? <BookmarkCheck size={14} className="fill-current" /> : <Bookmark size={14} />}
            </button>
          </div>
        </div>
      </article>
    </Link>
  )
}

function PromoBannerCard() {
  return (
    <div className="rounded-2xl overflow-hidden relative group bg-gradient-to-r from-brand-dark via-brand-card to-brand-dark border border-white/5">
      <div className="absolute -top-8 -right-8 w-32 h-32 rounded-full bg-brand-cyan/5" />
      <div className="absolute -bottom-6 -left-6 w-24 h-24 rounded-full bg-brand-blue/5" />
      <div className="relative p-5 flex items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center shadow-lg shrink-0 border border-white/10"><span className="text-brand-cyan font-black text-sm">WF</span></div>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold bg-brand-cyan/10 text-brand-cyan px-2 py-0.5 rounded-full border border-brand-cyan/20">SPONSORED</span>
              <span className="text-[10px] font-bold bg-purple-500/10 text-purple-400 px-2 py-0.5 rounded-full border border-purple-500/20">FEATURED</span>
            </div>
            <h3 className="text-white font-extrabold text-[16px] leading-tight">Start your future now</h3>
            <p className="text-gray-400 text-[12px] font-medium mt-0.5">Wells Fargo · Banking & Financial Services</p>
            <p className="text-gray-500 text-[12px] mt-1.5 leading-relaxed">Join a global leader in banking. 500+ roles open across technology, risk, and operations.</p>
            <div className="flex items-center gap-3 mt-3">
              <div className="flex items-center gap-1 text-gray-400 text-[11px] font-semibold"><Building2 size={11} /> 240,000+ Employees</div>
              <div className="flex items-center gap-1 text-gray-400 text-[11px] font-semibold"><Award size={11} /> Fortune 50</div>
            </div>
          </div>
        </div>
        <div className="shrink-0">
          <Link to="/companies" className="flex items-center gap-1.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[12px] px-4 py-2.5 rounded-full shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 group-hover:scale-105 transition-all duration-200 whitespace-nowrap">
            View Jobs <ArrowRight size={13} />
          </Link>
        </div>
      </div>
    </div>
  )
}

function RightSidebar({ query }) {
  return (
    <aside className="w-72 shrink-0 space-y-4 sticky top-[160px] h-fit hidden xl:block">
      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3"><Bell size={15} className="text-brand-cyan" /><span className="text-[13px] font-bold text-gray-200">Job Alerts</span></div>
        <p className="text-[12px] text-gray-500 mb-3 leading-relaxed">Get notified when new jobs matching {query ? `"${query}"` : 'your search'} are posted.</p>
        <input type="email" placeholder="your@email.com" className="w-full px-3 py-2.5 bg-white/5 border border-white/10 rounded-full text-[12px] text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-500 mb-2" />
        <button className="w-full py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[12px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all duration-150">Set Alert</button>
      </div>

      <div className="glass-card rounded-2xl p-4">
        <div className="flex items-center gap-2 mb-3"><TrendingUp size={15} className="text-brand-cyan" /><span className="text-[13px] font-bold text-gray-200">Trending Skills</span></div>
        <div className="flex flex-wrap gap-1.5">
          {['React','Python','AWS','Data Science','Node.js','Kubernetes','Figma','SQL','DevOps','Java'].map(skill => (
            <Link key={skill} to={`/jobs?q=${encodeURIComponent(skill)}`}
                  className="px-2.5 py-1 bg-white/5 hover:bg-brand-cyan/10 hover:text-brand-cyan text-gray-400 text-[11px] font-semibold rounded-full transition-all duration-150 border border-white/5 hover:border-brand-cyan/20">{skill}</Link>
          ))}
        </div>
      </div>

      <div className="rounded-2xl overflow-hidden glass-card">
        <div className="relative p-5 bg-gradient-to-br from-brand-dark to-brand-card">
          <div className="absolute -top-6 -right-6 w-24 h-24 rounded-full bg-brand-cyan/5" />
          <div className="absolute top-2 right-4"><span className="text-[10px] font-bold bg-white/10 text-gray-400 px-2 py-0.5 rounded-full">AD</span></div>
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-brand-cyan/10 rounded-lg flex items-center justify-center border border-brand-cyan/20"><Zap size={14} className="text-brand-cyan fill-brand-cyan" /></div>
            <span className="text-white font-extrabold text-[14px]">FastForward</span>
          </div>
          <p className="text-gray-400 text-[12px] leading-relaxed mb-3">Accelerate your job search. Get AI-curated matches, resume reviews, and recruiter connect.</p>
          <div className="flex flex-wrap gap-2 mb-4">
            {['AI Matching','Resume Review','Direct Apply'].map(f => <span key={f} className="text-[10px] font-semibold bg-brand-cyan/10 text-brand-cyan px-2 py-0.5 rounded-full border border-brand-cyan/20">✓ {f}</span>)}
          </div>
          <Link to="/register" className="block w-full py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-center text-brand-navy font-bold text-[12px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Try for Free</Link>
        </div>
      </div>
    </aside>
  )
}

export default function JobSearchPage() {
  const [searchParams, setSearchParams] = useSearchParams()
  const navigate = useNavigate()
  const query = searchParams.get('q') || ''

  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [sortBy, setSortBy] = useState('Relevance')
  const [selectedSalaries, setSelectedSalaries] = useState(new Set())
  const [selectedWorkModes, setSelectedWorkModes] = useState(new Set())
  const [selectedDepts, setSelectedDepts] = useState(new Set())
  const [selectedLocs, setSelectedLocs] = useState(new Set())
  const [expRange, setExpRange] = useState([0, 15])
  const [searchInput, setSearchInput] = useState(query)
  const [mobileFilters, setMobileFilters] = useState(false)

  const makeToggle = setter => val => setter(prev => { const n = new Set(prev); n.has(val) ? n.delete(val) : n.add(val); return n })
  const toggleSalary   = makeToggle(setSelectedSalaries)
  const toggleWorkMode = makeToggle(setSelectedWorkModes)
  const toggleDept     = makeToggle(setSelectedDepts)
  const toggleLoc      = makeToggle(setSelectedLocs)

  const clearAll = () => {
    setSelectedSalaries(new Set())
    setSelectedWorkModes(new Set())
    setSelectedDepts(new Set())
    setSelectedLocs(new Set())
    setExpRange([0, 15])
  }

  const loadJobs = useCallback(async () => {
    setLoading(true)
    try {
      const filters = { query, sortBy }
      if (selectedWorkModes.size) filters.workModes = [...selectedWorkModes]
      if (selectedSalaries.size) filters.salaryRanges = [...selectedSalaries].map(l => SALARY_RANGES.find(r => r.label === l)).filter(Boolean)
      if (selectedLocs.size) filters.locations = [...selectedLocs]
      if (selectedDepts.size) filters.departments = [...selectedDepts]
      if (expRange[0] > 0 || expRange[1] < 15) { filters.expMin = expRange[0]; filters.expMax = expRange[1] }
      const res = await fetchJobs(filters)
      setJobs(res.jobs)
    } catch (err) {
      console.error(err)
    } finally {
      setLoading(false)
    }
  }, [query, sortBy, selectedSalaries, selectedWorkModes, selectedDepts, selectedLocs, expRange])

  useEffect(() => { loadJobs() }, [loadJobs])
  useEffect(() => { setSearchInput(query) }, [query])

  const handleSearch = (e) => {
    e.preventDefault()
    const params = new URLSearchParams(searchParams)
    if (searchInput.trim()) params.set('q', searchInput.trim())
    else params.delete('q')
    setSearchParams(params)
  }

  const jobsWithPromo = useMemo(() => {
    const arr = []
    jobs.forEach((job, i) => { arr.push({ type:'job', data:job }); if (i === 2) arr.push({ type:'promo' }) })
    return arr
  }, [jobs])

  return (
    <div className="min-h-screen bg-brand-mist">
      <div className="bg-brand-navy/50 border-b border-white/5">
        <div className="max-w-[1400px] mx-auto px-4 py-2 flex items-center gap-2 text-[11px] text-gray-500">
          <Link to="/" className="hover:text-brand-cyan transition-colors">Home</Link><span>/</span>
          <span className="text-gray-400 font-medium">Jobs {query && <>for "{query}"</>}</span>
        </div>
      </div>

      <div className="bg-brand-navy/80 backdrop-blur-xl border-b border-white/5 sticky top-[64px] z-30">
        <div className="max-w-[1400px] mx-auto px-4 py-3">
          <form onSubmit={handleSearch} className="flex items-center gap-3">
            <div className="flex-1 flex items-center bg-white/5 rounded-full border border-white/10 focus-within:border-brand-cyan/30 transition-all duration-200 px-4 py-2.5 gap-2">
              <Search size={16} className="text-gray-500 shrink-0" />
              <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)}
                     className="flex-1 bg-transparent text-[13px] text-gray-200 outline-none placeholder-gray-500 font-medium"
                     placeholder="Search jobs, skills, companies..." />
              {searchInput && <button type="button" onClick={() => { setSearchInput(''); const p = new URLSearchParams(searchParams); p.delete('q'); setSearchParams(p) }}
                                      className="text-gray-500 hover:text-gray-300 transition-colors"><X size={14} /></button>}
            </div>
            <button type="submit" className="px-6 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[13px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Search</button>
            <button type="button" onClick={() => setMobileFilters(true)} className="lg:hidden px-3 py-2.5 border border-white/10 rounded-full text-gray-400 hover:bg-white/5 transition-colors">
              <Filter size={16} />
            </button>
          </form>
        </div>
      </div>

      <div className="hidden lg:block">
        <HorizontalFilterBar
          selectedSalaries={selectedSalaries} toggleSalary={toggleSalary}
          selectedWorkModes={selectedWorkModes} toggleWorkMode={toggleWorkMode}
          selectedDepts={selectedDepts} toggleDept={toggleDept}
          selectedLocs={selectedLocs} toggleLoc={toggleLoc}
          expRange={expRange} setExpRange={setExpRange} onClearAll={clearAll}
        />
      </div>

      <div className="max-w-[1400px] mx-auto px-4 py-5">
        <div className="flex gap-5 items-start">
          <main className="flex-1 min-w-0">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h1 className="text-[15px] font-bold text-gray-200">
                  {loading ? <span className="flex items-center gap-2"><Loader2 size={14} className="animate-spin text-brand-cyan" /> Searching...</span> : <>{jobs.length.toLocaleString()} <span className="text-gray-500 font-normal">jobs found</span> {query && <> for <span className="text-brand-cyan">"{query}"</span></>}</>}
                </h1>
                {(selectedSalaries.size > 0 || selectedWorkModes.size > 0) && (
                  <div className="flex items-center gap-1.5 mt-1 flex-wrap">
                    <span className="text-[11px] text-gray-500">Filtered by:</span>
                    {[...selectedSalaries, ...selectedWorkModes].map(s => (
                      <span key={s} className="text-[11px] font-semibold bg-brand-cyan/10 text-brand-cyan px-2 py-0.5 rounded-full border border-brand-cyan/20">{s}</span>
                    ))}
                  </div>
                )}
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <span className="text-[12px] text-gray-500">Sort by:</span>
                <select value={sortBy} onChange={e => setSortBy(e.target.value)}
                        className="text-[12px] font-semibold text-gray-300 bg-white/5 border border-white/10 rounded-full px-3 py-1.5 outline-none focus:border-brand-cyan/30 cursor-pointer">
                  <option>Relevance</option><option>Date posted</option><option>Salary: High to Low</option><option>Salary: Low to High</option>
                </select>
              </div>
            </div>

            {loading ? (
              <div className="space-y-3">{[1,2,3,4].map(i => <SkeletonCard key={i} />)}</div>
            ) : jobs.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5"><Briefcase size={28} className="text-gray-500" /></div>
                <h3 className="text-lg font-bold text-gray-300 mb-2">No jobs found</h3>
                <p className="text-gray-500 text-sm mb-4">Try adjusting your filters or search terms.</p>
                <button onClick={clearAll} className="px-6 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-semibold text-sm rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Clear all filters</button>
              </div>
            ) : (
              <div className="space-y-3">
                {jobsWithPromo.map((item, idx) =>
                  item.type === 'promo' ? <PromoBannerCard key="promo" /> : <JobCard key={item.data.id} job={item.data} />
                )}
              </div>
            )}

            {jobs.length > 0 && (
              <div className="flex items-center justify-center gap-2 mt-8">
                {[1,2,3].map(p => (
                  <button key={p} className={`w-9 h-9 rounded-full text-sm font-bold transition-all duration-150 ${p === 1 ? 'bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy shadow-lg shadow-brand-cyan/20' : 'border border-white/10 text-gray-400 hover:border-brand-cyan/20 hover:text-brand-cyan'}`}>{p}</button>
                ))}
                <span className="text-gray-500 text-sm">...</span>
              </div>
            )}
          </main>

          <RightSidebar query={query} />
        </div>
      </div>

      {mobileFilters && (
        <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm lg:hidden" onClick={() => setMobileFilters(false)}>
          <div className="absolute right-0 top-0 bottom-0 w-[85%] max-w-sm bg-brand-card overflow-y-auto border-l border-white/5" onClick={e => e.stopPropagation()}>
            <div className="flex items-center justify-between p-4 border-b border-white/5">
              <h3 className="font-bold text-white">Filters</h3>
              <button onClick={() => setMobileFilters(false)} className="text-gray-400 hover:text-white transition-colors"><X size={20} /></button>
            </div>
            <MobileFilterPanel
              selectedSalaries={selectedSalaries} toggleSalary={toggleSalary}
              selectedWorkModes={selectedWorkModes} toggleWorkMode={toggleWorkMode}
              selectedDepts={selectedDepts} toggleDept={toggleDept}
              selectedLocs={selectedLocs} toggleLoc={toggleLoc}
              expRange={expRange} setExpRange={setExpRange} onClearAll={clearAll}
            />
          </div>
        </div>
      )}
    </div>
  )
}
