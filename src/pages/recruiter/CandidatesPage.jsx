import { useState, useEffect, useRef } from 'react'
import {
  Search, MapPin, Briefcase, IndianRupee, Clock, Sparkles, X, ChevronDown,
  Users, Bookmark, BookmarkCheck, Send,
} from 'lucide-react'
import { fetchCandidates } from '../../services/api'
import { RECRUITER_LOCATIONS } from '../../data/recruiterData'
import CandidateDetailModal from '../../components/recruiter/CandidateDetailModal'

const EXP_BANDS = [
  { label: 'Any experience', min: null, max: null },
  { label: '0 - 2 years',    min: 0,  max: 2 },
  { label: '3 - 5 years',    min: 3,  max: 5 },
  { label: '6 - 10 years',   min: 6,  max: 10 },
  { label: '10+ years',      min: 10, max: 50 },
]

const POPULAR_SKILLS = ['react', 'python', 'aws', 'java', 'node.js', 'figma', 'machine learning', 'kubernetes']

function Dropdown({ value, label, options, onSelect, icon: Icon }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)} className="flex items-center gap-2 px-3.5 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[12.5px] font-medium text-gray-300 hover:border-brand-cyan/30 transition-all w-full justify-between">
        <span className="flex items-center gap-2 min-w-0"><Icon size={14} className="text-gray-500 shrink-0" /> <span className="truncate">{value || label}</span></span>
        <ChevronDown size={13} className={`text-gray-500 shrink-0 transition-transform ${open ? 'rotate-180' : ''}`} />
      </button>
      {open && (
        <div className="absolute top-full left-0 mt-1 w-full min-w-[180px] bg-brand-card/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 py-1.5 z-30 max-h-64 overflow-y-auto no-scrollbar animate-slideDown">
          {options.map(opt => (
            <button key={opt.label} onClick={() => { onSelect(opt); setOpen(false) }}
                    className={`block w-full text-left px-3.5 py-2 text-[12.5px] hover:bg-brand-cyan/10 transition-colors ${value === opt.label ? 'text-brand-cyan font-semibold' : 'text-gray-400'}`}>
              {opt.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

export default function CandidatesPage() {
  const [candidates, setCandidates] = useState([])
  const [loading, setLoading] = useState(true)
  const [query, setQuery] = useState('')
  const [location, setLocation] = useState(null)
  const [exp, setExp] = useState(EXP_BANDS[0])
  const [skill, setSkill] = useState('')
  const [selected, setSelected] = useState(null)
  const [saved, setSaved] = useState([])
  const [invited, setInvited] = useState([])

  const runSearch = () => {
    setLoading(true)
    fetchCandidates({
      query: query.trim() || undefined,
      location: location || undefined,
      expMin: exp.min, expMax: exp.max,
      skill: skill || undefined,
    }).then(setCandidates).finally(() => setLoading(false))
  }

  useEffect(() => { runSearch() }, []) // initial load

  // Re-run when structured filters change (text search uses Enter / button).
  useEffect(() => { runSearch() }, [location, exp, skill]) // eslint-disable-line react-hooks/exhaustive-deps

  const toggleSave = (id) => setSaved(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id])
  const invite = (id) => setInvited(prev => prev.includes(id) ? prev : [...prev, id])

  const locationOptions = [{ label: 'All locations', value: null }, ...RECRUITER_LOCATIONS.map(l => ({ label: l, value: l }))]
  const activeFilters = (location ? 1 : 0) + (exp.min != null ? 1 : 0) + (skill ? 1 : 0)

  const clearAll = () => { setQuery(''); setLocation(null); setExp(EXP_BANDS[0]); setSkill('') }

  return (
    <div className="space-y-5 animate-fade-up">
      <div>
        <h2 className="text-xl font-black text-white">Find Candidates</h2>
        <p className="text-[13px] text-gray-500 mt-0.5">Search our database of pre-screened candidates and invite them to apply.</p>
      </div>

      {/* Search bar */}
      <div className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center bg-white/5 border border-white/10 rounded-xl px-4 py-3 gap-3 focus-within:border-brand-cyan/30 transition-colors">
          <Search size={17} className="text-gray-500 shrink-0" />
          <input value={query} onChange={e => setQuery(e.target.value)} onKeyDown={e => e.key === 'Enter' && runSearch()}
                 placeholder="Search by name, role, skill or company…"
                 className="flex-1 bg-transparent text-[13.5px] text-gray-200 outline-none placeholder-gray-500" />
          <button onClick={runSearch} className="px-5 py-1.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[12.5px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all shrink-0">Search</button>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
          <Dropdown icon={MapPin} label="All locations" value={location} options={locationOptions} onSelect={(o) => setLocation(o.value)} />
          <Dropdown icon={Briefcase} label="Any experience" value={exp.min != null ? exp.label : null} options={EXP_BANDS} onSelect={setExp} />
          <Dropdown icon={Sparkles} label="Any skill" value={skill || null}
                    options={[{ label: 'Any skill', value: '' }, ...POPULAR_SKILLS.map(s => ({ label: s, value: s }))]}
                    onSelect={(o) => setSkill(o.value)} />
        </div>
        {activeFilters > 0 && (
          <div className="flex items-center gap-2 pt-1">
            <span className="text-[11.5px] text-gray-500">{activeFilters} filter{activeFilters > 1 && 's'} active</span>
            <button onClick={clearAll} className="flex items-center gap-1 text-[11.5px] font-semibold text-brand-cyan hover:text-brand-teal transition-colors"><X size={12} /> Clear all</button>
          </div>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">{[0,1,2,3].map(i => <div key={i} className="glass-card rounded-2xl h-44 animate-pulse" />)}</div>
      ) : candidates.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5"><Users size={28} className="text-gray-500" /></div>
          <h3 className="text-lg font-bold text-gray-300 mb-2">No candidates found</h3>
          <p className="text-gray-500 text-sm mb-6">Try widening your filters or searching a different skill.</p>
          <button onClick={clearAll} className="px-6 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold rounded-full transition-all inline-flex items-center gap-2">Reset Filters</button>
        </div>
      ) : (
        <>
          <p className="text-[12.5px] text-gray-500">{candidates.length} candidate{candidates.length !== 1 && 's'} found</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {candidates.map(c => (
              <article key={c.id} className="glass-card rounded-2xl p-5 hover:border-brand-cyan/20 transition-all">
                <div className="flex items-start gap-3.5 mb-3">
                  <button onClick={() => setSelected(c)} className={`${c.color} w-12 h-12 rounded-xl flex items-center justify-center text-white font-black text-sm shrink-0 hover:scale-105 transition-transform`}>{c.initials}</button>
                  <div className="min-w-0 flex-1">
                    <button onClick={() => setSelected(c)} className="text-[14.5px] font-bold text-gray-200 hover:text-brand-cyan transition-colors text-left block truncate w-full">{c.name}</button>
                    <p className="text-[12.5px] text-gray-500 truncate">{c.title} · {c.currentCompany}</p>
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mt-1.5 text-[11px] text-gray-500">
                      <span className="flex items-center gap-1"><Briefcase size={11} /> {c.experience}</span>
                      <span className="flex items-center gap-1"><MapPin size={11} /> {c.location}</span>
                      <span className="flex items-center gap-1"><IndianRupee size={11} /> {c.expectedSalary} LPA</span>
                      <span className="flex items-center gap-1"><Clock size={11} /> {c.noticePeriod}d notice</span>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-1.5 mb-4">
                  {c.skills.slice(0, 4).map(s => <span key={s} className="px-2.5 py-0.5 bg-brand-cyan/10 text-brand-cyan text-[11px] font-semibold rounded-full border border-brand-cyan/20 capitalize">{s}</span>)}
                  {c.skills.length > 4 && <span className="px-2.5 py-0.5 bg-white/5 text-gray-500 text-[11px] font-semibold rounded-full border border-white/5">+{c.skills.length - 4}</span>}
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-white/5">
                  <button onClick={() => invite(c.id)} disabled={invited.includes(c.id)}
                          className={`flex-1 flex items-center justify-center gap-1.5 py-2 text-[12px] font-semibold rounded-full transition-all ${invited.includes(c.id)
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 cursor-default'
                            : 'text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal hover:shadow-lg hover:shadow-brand-cyan/20'}`}>
                    {invited.includes(c.id) ? <>Invited</> : <><Send size={13} /> Invite to Apply</>}
                  </button>
                  <button onClick={() => toggleSave(c.id)}
                          className={`px-3 py-2 rounded-full border transition-all ${saved.includes(c.id)
                            ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20'
                            : 'bg-white/5 text-gray-400 border-white/10 hover:border-brand-cyan/20 hover:text-brand-cyan'}`}>
                    {saved.includes(c.id) ? <BookmarkCheck size={15} className="fill-current" /> : <Bookmark size={15} />}
                  </button>
                </div>
              </article>
            ))}
          </div>
        </>
      )}

      {selected && (
        <CandidateDetailModal
          candidate={selected}
          onClose={() => setSelected(null)}
          actions={
            <div className="flex items-center gap-2">
              <button onClick={() => { invite(selected.id) }} disabled={invited.includes(selected.id)}
                      className={`flex-1 flex items-center justify-center gap-1.5 py-2.5 text-[13px] font-bold rounded-full transition-all ${invited.includes(selected.id)
                        ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                        : 'text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal'}`}>
                {invited.includes(selected.id) ? 'Invited ✓' : <><Send size={14} /> Invite to Apply</>}
              </button>
              <button onClick={() => toggleSave(selected.id)}
                      className={`px-4 py-2.5 rounded-full border transition-all ${saved.includes(selected.id) ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20' : 'bg-white/5 text-gray-400 border-white/10'}`}>
                {saved.includes(selected.id) ? <BookmarkCheck size={16} className="fill-current" /> : <Bookmark size={16} />}
              </button>
            </div>
          }
        />
      )}
    </div>
  )
}
