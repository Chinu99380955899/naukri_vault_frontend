import { useState, useEffect, useRef } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Users, Eye, MoreVertical, Pencil, Pause, Play, XCircle,
  Trash2, PlusCircle, MapPin, IndianRupee, Clock, Search, ArrowRight, Send,
} from 'lucide-react'
import {
  fetchRecruiterJobs, fetchApplicants, setRecruiterJobStatus, deleteRecruiterJob,
} from '../../services/api'

const STATUS_STYLE = {
  active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  paused: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  closed: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  draft:  'bg-violet-500/10 text-violet-300 border-violet-500/20',
}

const FILTERS = ['all', 'active', 'paused', 'draft', 'closed']

function daysAgo(dateStr) {
  const diff = Math.round((Date.now() - new Date(dateStr).getTime()) / 86400000)
  if (diff <= 0) return 'today'
  if (diff === 1) return '1 day ago'
  return `${diff} days ago`
}

function JobMenu({ job, onStatus, onDelete }) {
  const [open, setOpen] = useState(false)
  const ref = useRef(null)
  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const items = []
  items.push({ label: 'Edit job', icon: Pencil, to: `/recruiter/jobs/${job.id}/edit` })
  if (job.status === 'draft') items.push({ label: 'Publish', icon: Send, action: () => onStatus(job.id, 'active') })
  if (job.status === 'active') items.push({ label: 'Pause', icon: Pause, action: () => onStatus(job.id, 'paused') })
  if (job.status === 'paused') items.push({ label: 'Resume', icon: Play, action: () => onStatus(job.id, 'active') })
  if (job.status !== 'closed' && job.status !== 'draft') items.push({ label: 'Close job', icon: XCircle, action: () => onStatus(job.id, 'closed') })
  items.push({ label: 'Delete', icon: Trash2, danger: true, action: () => onDelete(job) })

  return (
    <div className="relative" ref={ref}>
      <button onClick={() => setOpen(v => !v)} className="w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/5 transition-colors">
        <MoreVertical size={18} />
      </button>
      {open && (
        <div className="absolute top-full right-0 mt-1 w-44 bg-brand-card/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 py-1.5 z-20 animate-slideDown">
          {items.map(item => {
            const Icon = item.icon
            const cls = `flex items-center gap-2.5 w-full px-3.5 py-2 text-[12.5px] font-medium transition-colors ${
              item.danger ? 'text-red-400 hover:bg-red-500/10' : 'text-gray-400 hover:text-brand-cyan hover:bg-brand-cyan/10'}`
            return item.to ? (
              <Link key={item.label} to={item.to} onClick={() => setOpen(false)} className={cls}><Icon size={14} /> {item.label}</Link>
            ) : (
              <button key={item.label} onClick={() => { item.action(); setOpen(false) }} className={cls}><Icon size={14} /> {item.label}</button>
            )
          })}
        </div>
      )}
    </div>
  )
}

export default function ManageJobsPage() {
  const [jobs, setJobs] = useState([])
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('all')
  const [query, setQuery] = useState('')
  const [confirmDelete, setConfirmDelete] = useState(null)

  useEffect(() => {
    Promise.all([fetchRecruiterJobs(), fetchApplicants()])
      .then(([j, a]) => { setJobs(j); setApplicants(a) })
      .finally(() => setLoading(false))
  }, [])

  const countFor = (jobId) => applicants.filter(a => a.jobId === jobId).length
  const newCountFor = (jobId) => applicants.filter(a => a.jobId === jobId && a.stage === 'new').length

  const handleStatus = async (id, status) => {
    setJobs(prev => prev.map(j => j.id === id ? { ...j, status } : j))
    try { await setRecruiterJobStatus(id, status) } catch { /* revert handled by reload on error */ }
  }

  const handleDelete = async () => {
    const job = confirmDelete
    setConfirmDelete(null)
    setJobs(prev => prev.filter(j => j.id !== job.id))
    try { await deleteRecruiterJob(job.id) } catch { /* ignore */ }
  }

  const visible = jobs
    .filter(j => filter === 'all' || j.status === filter)
    .filter(j => !query.trim() || j.title.toLowerCase().includes(query.toLowerCase()))

  const counts = FILTERS.reduce((acc, f) => {
    acc[f] = f === 'all' ? jobs.length : jobs.filter(j => j.status === f).length
    return acc
  }, {})

  if (loading) {
    return <div className="space-y-4">{[0,1,2].map(i => <div key={i} className="glass-card rounded-2xl h-32 animate-pulse" />)}</div>
  }

  return (
    <div className="space-y-5 animate-fade-up">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-white">Manage Jobs</h2>
          <p className="text-[13px] text-gray-500 mt-0.5">{jobs.length} total job{jobs.length !== 1 && 's'} · {counts.active} active</p>
        </div>
        <Link to="/recruiter/post-job" className="flex items-center gap-1.5 px-4 py-2.5 text-[12.5px] font-bold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all w-fit">
          <PlusCircle size={15} /> Post a Job
        </Link>
      </div>

      {/* Controls */}
      <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between">
        <div className="flex items-center gap-2 flex-wrap">
          {FILTERS.map(f => (
            <button key={f} onClick={() => setFilter(f)}
                    className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-all capitalize ${filter === f
                      ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30'
                      : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'}`}>
              {f} <span className="opacity-60">{counts[f]}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center bg-white/5 border border-white/10 rounded-full px-3.5 py-2 gap-2 sm:w-64 focus-within:border-brand-cyan/30 transition-colors">
          <Search size={15} className="text-gray-500" />
          <input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search jobs…"
                 className="flex-1 bg-transparent text-[13px] text-gray-200 outline-none placeholder-gray-500" />
        </div>
      </div>

      {/* List */}
      {visible.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center">
          <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5"><Briefcase size={28} className="text-gray-500" /></div>
          <h3 className="text-lg font-bold text-gray-300 mb-2">No jobs here</h3>
          <p className="text-gray-500 text-sm mb-6">{filter === 'all' ? 'Post your first job to start hiring.' : `You have no ${filter} jobs.`}</p>
          <Link to="/recruiter/post-job" className="px-6 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold rounded-full transition-all inline-flex items-center gap-2">Post a Job <ArrowRight size={16} /></Link>
        </div>
      ) : (
        <div className="space-y-3">
          {visible.map(job => {
            const total = countFor(job.id)
            const fresh = newCountFor(job.id)
            return (
              <article key={job.id} className="glass-card rounded-2xl p-5 hover:border-brand-cyan/20 transition-all">
                <div className="flex items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 flex-wrap mb-1.5">
                      <h3 className="text-[15px] font-bold text-white">{job.title}</h3>
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border capitalize ${STATUS_STYLE[job.status]}`}>{job.status}</span>
                      {fresh > 0 && <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-brand-cyan/15 text-brand-cyan border border-brand-cyan/20">{fresh} new</span>}
                    </div>
                    <p className="text-[12px] text-gray-500 mb-3">{job.department}</p>
                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-[12px] text-gray-400">
                      <span className="flex items-center gap-1.5"><MapPin size={13} className="text-gray-500" /> {job.location}</span>
                      <span className="flex items-center gap-1.5"><IndianRupee size={13} className="text-gray-500" /> {job.salaryDisplay}</span>
                      <span className="flex items-center gap-1.5"><Briefcase size={13} className="text-gray-500" /> {job.experience}</span>
                      <span className="flex items-center gap-1.5"><Clock size={13} className="text-gray-500" /> {daysAgo(job.postedDate)}</span>
                    </div>
                  </div>
                  <JobMenu job={job} onStatus={handleStatus} onDelete={setConfirmDelete} />
                </div>

                <div className="flex items-center justify-between gap-3 mt-4 pt-4 border-t border-white/5">
                  <div className="flex items-center gap-5">
                    <span className="flex items-center gap-1.5 text-[12.5px] text-gray-400"><Eye size={14} className="text-gray-500" /> <span className="font-bold text-white">{job.views.toLocaleString()}</span> views</span>
                    <span className="flex items-center gap-1.5 text-[12.5px] text-gray-400"><Users size={14} className="text-gray-500" /> <span className="font-bold text-white">{total}</span> applicants</span>
                    <span className="hidden sm:flex items-center gap-1.5 text-[12.5px] text-gray-400"><Briefcase size={14} className="text-gray-500" /> <span className="font-bold text-white">{job.openings}</span> openings</span>
                  </div>
                  <Link to={`/recruiter/jobs/${job.id}/applicants`}
                        className="flex items-center gap-1.5 px-4 py-2 text-[12px] font-semibold text-brand-cyan border border-brand-cyan/20 rounded-full hover:bg-brand-cyan/10 transition-colors shrink-0">
                    View Applicants <ArrowRight size={13} />
                  </Link>
                </div>
              </article>
            )
          })}
        </div>
      )}

      {/* Delete confirm */}
      {confirmDelete && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4 bg-black/60 backdrop-blur-sm animate-fade-in" onClick={() => setConfirmDelete(null)}>
          <div className="glass-card rounded-2xl p-6 max-w-sm w-full animate-scale-in" onClick={e => e.stopPropagation()}>
            <div className="w-12 h-12 bg-red-500/10 border border-red-500/20 rounded-2xl flex items-center justify-center mb-4"><Trash2 size={22} className="text-red-400" /></div>
            <h3 className="text-[16px] font-bold text-white mb-1.5">Delete this job?</h3>
            <p className="text-[13px] text-gray-500 mb-5">“{confirmDelete.title}” and all its applicants will be permanently removed. This can't be undone.</p>
            <div className="flex items-center gap-3">
              <button onClick={handleDelete} className="flex-1 py-2.5 bg-red-500/90 text-white font-bold text-[13px] rounded-full hover:bg-red-500 transition-colors">Delete</button>
              <button onClick={() => setConfirmDelete(null)} className="flex-1 py-2.5 border border-white/10 text-gray-300 font-semibold text-[13px] rounded-full hover:bg-white/5 transition-colors">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
