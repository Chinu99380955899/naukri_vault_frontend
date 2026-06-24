import { useState, useEffect, useRef, useMemo } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Users, ArrowLeft, ChevronDown, Sparkles, Clock, MapPin,
  MoveRight, Briefcase, LayoutGrid, List as ListIcon, Search,
} from 'lucide-react'
import {
  fetchApplicants, fetchRecruiterJobs, fetchRecruiterJobById, updateApplicantStage,
} from '../../services/api'
import { PIPELINE_STAGES } from '../../data/recruiterData'
import CandidateDetailModal from '../../components/recruiter/CandidateDetailModal'

const BOARD_STAGES = PIPELINE_STAGES // new, shortlisted, interview, offer, hired, rejected

function daysAgo(dateStr) {
  const diff = Math.round((Date.now() - new Date(dateStr).getTime()) / 86400000)
  if (diff <= 0) return 'today'
  if (diff === 1) return '1d ago'
  return `${diff}d ago`
}

function StageMenu({ current, onMove }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])
  return (
    <div className="relative" ref={ref}>
      <button onClick={(e) => { e.stopPropagation(); setOpen(v => !v) }}
              className="flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-semibold text-gray-400 hover:text-brand-cyan hover:bg-brand-cyan/10 border border-white/10 hover:border-brand-cyan/20 transition-all">
        <MoveRight size={12} /> Move
      </button>
      {open && (
        <div className="absolute bottom-full right-0 mb-1 w-36 bg-brand-card/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 py-1.5 z-30 animate-slideDown" onClick={e => e.stopPropagation()}>
          {BOARD_STAGES.filter(s => s.id !== current).map(s => (
            <button key={s.id} onClick={() => { onMove(s.id); setOpen(false) }}
                    className="flex items-center gap-2 w-full px-3 py-1.5 text-[12px] font-medium text-gray-400 hover:text-brand-cyan hover:bg-brand-cyan/10 transition-colors">
              <span className={`w-2 h-2 rounded-full ${s.dot}`} /> {s.label}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}

function ApplicantCard({ app, onOpen, onMove }) {
  const c = app.candidate
  return (
    <article onClick={() => onOpen(app)}
             className="glass-card rounded-xl p-3.5 cursor-pointer hover:border-brand-cyan/30 transition-all">
      <div className="flex items-start gap-3 mb-2.5">
        <div className={`${c.color} w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-[12px] shrink-0`}>{c.initials}</div>
        <div className="min-w-0 flex-1">
          <p className="text-[13px] font-bold text-gray-200 truncate">{c.name}</p>
          <p className="text-[11.5px] text-gray-500 truncate">{c.title}</p>
        </div>
        <span className="flex items-center gap-0.5 text-[11px] font-black text-brand-cyan shrink-0"><Sparkles size={11} /> {app.matchScore}%</span>
      </div>
      <div className="flex flex-wrap gap-1 mb-2.5">
        {c.skills.slice(0, 3).map(s => (
          <span key={s} className="px-2 py-0.5 bg-white/5 text-gray-400 text-[10px] font-semibold rounded-full border border-white/5 capitalize">{s}</span>
        ))}
      </div>
      <div className="flex items-center justify-between pt-2.5 border-t border-white/5">
        <div className="flex items-center gap-2 text-[10.5px] text-gray-500">
          <span className="flex items-center gap-0.5"><MapPin size={11} /> {c.location}</span>
          <span className="flex items-center gap-0.5"><Clock size={11} /> {daysAgo(app.appliedDate)}</span>
        </div>
        <StageMenu current={app.stage} onMove={(stage) => onMove(app.id, stage)} />
      </div>
    </article>
  )
}

export default function JobApplicantsPage() {
  const { id } = useParams()
  const [job, setJob] = useState(null)
  const [jobs, setJobs] = useState([])
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)
  const [selected, setSelected] = useState(null)
  const [jobFilter, setJobFilter] = useState(id || 'all')
  const [view, setView] = useState('board')
  const [query, setQuery] = useState('')
  const [jobDropOpen, setJobDropOpen] = useState(false)
  const jobDropRef = useRef(null)

  useEffect(() => {
    const tasks = [fetchApplicants(), fetchRecruiterJobs()]
    if (id) tasks.push(fetchRecruiterJobById(id).catch(() => null))
    Promise.all(tasks)
      .then(([apps, allJobs, single]) => {
        setApplicants(apps); setJobs(allJobs)
        if (id) setJob(single)
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    const h = e => { if (jobDropRef.current && !jobDropRef.current.contains(e.target)) setJobDropOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const handleMove = async (applicantId, stage) => {
    setApplicants(prev => prev.map(a => a.id === applicantId ? { ...a, stage } : a))
    setSelected(prev => prev && prev.id === applicantId ? { ...prev, stage } : prev)
    try { await updateApplicantStage(applicantId, stage) } catch { /* ignore */ }
  }

  const scopedJobId = id || (jobFilter !== 'all' ? jobFilter : null)

  const filtered = useMemo(() => applicants
    .filter(a => !scopedJobId || a.jobId === scopedJobId)
    .filter(a => !query.trim() || a.candidate.name.toLowerCase().includes(query.toLowerCase()) || a.candidate.skills.some(s => s.includes(query.toLowerCase()))),
    [applicants, scopedJobId, query])

  const byStage = (stageId) => filtered.filter(a => a.stage === stageId)

  if (loading) {
    return <div className="flex gap-4 overflow-hidden">{[0,1,2,3].map(i => <div key={i} className="glass-card rounded-2xl h-96 w-72 shrink-0 animate-pulse" />)}</div>
  }

  const heading = id ? (job?.title || 'Applicants') : 'All Applicants'
  const activeJob = jobs.find(j => j.id === jobFilter)

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div>
        {id && (
          <Link to="/recruiter/jobs" className="flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-brand-cyan transition-colors mb-3">
            <ArrowLeft size={14} /> Back to jobs
          </Link>
        )}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-xl font-black text-white">{heading}</h2>
            <p className="text-[13px] text-gray-500 mt-0.5">{filtered.length} candidate{filtered.length !== 1 && 's'} in pipeline</p>
          </div>
          <div className="flex items-center gap-2">
            {/* Job filter (only on the all-applicants view) */}
            {!id && (
              <div className="relative" ref={jobDropRef}>
                <button onClick={() => setJobDropOpen(v => !v)} className="flex items-center gap-2 px-3.5 py-2 bg-white/5 border border-white/10 rounded-full text-[12.5px] font-medium text-gray-300 hover:border-brand-cyan/30 transition-all">
                  <Briefcase size={14} className="text-gray-500" />
                  <span className="max-w-[140px] truncate">{jobFilter === 'all' ? 'All jobs' : activeJob?.title}</span>
                  <ChevronDown size={13} className={`text-gray-500 transition-transform ${jobDropOpen ? 'rotate-180' : ''}`} />
                </button>
                {jobDropOpen && (
                  <div className="absolute top-full right-0 mt-1 w-60 bg-brand-card/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 py-1.5 z-30 max-h-72 overflow-y-auto no-scrollbar animate-slideDown">
                    <button onClick={() => { setJobFilter('all'); setJobDropOpen(false) }} className={`block w-full text-left px-3.5 py-2 text-[12.5px] hover:bg-brand-cyan/10 transition-colors ${jobFilter === 'all' ? 'text-brand-cyan font-semibold' : 'text-gray-400'}`}>All jobs</button>
                    {jobs.map(j => (
                      <button key={j.id} onClick={() => { setJobFilter(j.id); setJobDropOpen(false) }} className={`block w-full text-left px-3.5 py-2 text-[12.5px] truncate hover:bg-brand-cyan/10 transition-colors ${jobFilter === j.id ? 'text-brand-cyan font-semibold' : 'text-gray-400'}`}>{j.title}</button>
                    ))}
                  </div>
                )}
              </div>
            )}
            <div className="flex items-center bg-white/5 border border-white/10 rounded-full px-3 py-2 gap-2 w-40 sm:w-52 focus-within:border-brand-cyan/30 transition-colors">
              <Search size={14} className="text-gray-500" />
              <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search…" className="flex-1 bg-transparent text-[12.5px] text-gray-200 outline-none placeholder-gray-500" />
            </div>
            <div className="hidden sm:flex items-center bg-white/5 border border-white/10 rounded-full p-0.5">
              <button onClick={() => setView('board')} className={`p-1.5 rounded-full transition-colors ${view === 'board' ? 'bg-brand-cyan/15 text-brand-cyan' : 'text-gray-500 hover:text-gray-300'}`}><LayoutGrid size={15} /></button>
              <button onClick={() => setView('list')} className={`p-1.5 rounded-full transition-colors ${view === 'list' ? 'bg-brand-cyan/15 text-brand-cyan' : 'text-gray-500 hover:text-gray-300'}`}><ListIcon size={15} /></button>
            </div>
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5"><Users size={28} className="text-gray-500" /></div>
          <h3 className="text-lg font-bold text-gray-300 mb-2">No applicants yet</h3>
          <p className="text-gray-500 text-sm">Applicants will appear here as candidates apply. Try sourcing from <Link to="/recruiter/candidates" className="text-brand-cyan font-semibold">Find Candidates</Link>.</p>
        </div>
      ) : view === 'board' ? (
        /* Kanban board */
        <div className="flex gap-4 overflow-x-auto pb-4 -mx-1 px-1 no-scrollbar">
          {BOARD_STAGES.map(stage => {
            const items = byStage(stage.id)
            return (
              <div key={stage.id} className="w-72 shrink-0 flex flex-col">
                <div className="flex items-center justify-between px-1 mb-3">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${stage.dot}`} />
                    <span className="text-[13px] font-bold text-gray-200">{stage.label}</span>
                  </div>
                  <span className="text-[11px] font-bold text-gray-500 bg-white/5 px-2 py-0.5 rounded-full">{items.length}</span>
                </div>
                <div className="flex-1 space-y-2.5 min-h-[120px] rounded-2xl bg-white/[0.015] border border-white/5 p-2.5">
                  {items.map(app => <ApplicantCard key={app.id} app={app} onOpen={setSelected} onMove={handleMove} />)}
                  {items.length === 0 && <p className="text-[11.5px] text-gray-600 text-center py-6">Empty</p>}
                </div>
              </div>
            )
          })}
        </div>
      ) : (
        /* List view */
        <div className="space-y-3">
          {filtered.map(app => {
            const stage = PIPELINE_STAGES.find(s => s.id === app.stage)
            const c = app.candidate
            return (
              <article key={app.id} onClick={() => setSelected(app)} className="glass-card rounded-2xl p-4 cursor-pointer hover:border-brand-cyan/20 transition-all">
                <div className="flex items-center gap-4">
                  <div className={`${c.color} w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0`}>{c.initials}</div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-bold text-gray-200 truncate">{c.name}</p>
                      <span className="flex items-center gap-0.5 text-[11px] font-black text-brand-cyan"><Sparkles size={11} /> {app.matchScore}%</span>
                    </div>
                    <p className="text-[12px] text-gray-500 truncate">{c.title} · {c.experience} · {c.location}</p>
                  </div>
                  {!id && <span className="hidden md:block text-[11.5px] text-gray-500 truncate max-w-[140px]">{app.job?.title}</span>}
                  <span className={`text-[10.5px] font-bold px-2.5 py-1 rounded-full border ${stage.color} shrink-0`}>{stage.label}</span>
                  <div onClick={e => e.stopPropagation()}><StageMenu current={app.stage} onMove={(s) => handleMove(app.id, s)} /></div>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {selected && (
        <CandidateDetailModal
          candidate={selected.candidate}
          applicant={selected}
          onClose={() => setSelected(null)}
          actions={
            <div className="space-y-2">
              <p className="text-[11px] text-gray-500 font-semibold uppercase tracking-wide px-1">Move to stage</p>
              <div className="grid grid-cols-3 gap-2">
                {BOARD_STAGES.map(s => (
                  <button key={s.id} onClick={() => handleMove(selected.id, s.id)}
                          className={`flex items-center justify-center gap-1 py-2 rounded-lg text-[11px] font-semibold border transition-all ${selected.stage === s.id
                            ? s.color
                            : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'}`}>
                    <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} /> {s.label.split(' ')[0]}
                  </button>
                ))}
              </div>
            </div>
          }
        />
      )}
    </div>
  )
}
