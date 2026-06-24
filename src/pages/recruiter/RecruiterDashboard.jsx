import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Briefcase, Users, CalendarClock, Trophy, Eye, ArrowRight, ArrowUpRight,
  PlusCircle, Search, Clock,
} from 'lucide-react'
import { fetchRecruiterStats, fetchRecruiterJobs, fetchApplicants } from '../../services/api'
import { PIPELINE_STAGES } from '../../data/recruiterData'
import { useRecruiter } from '../../context/RecruiterContext'

const STATUS_STYLE = {
  active: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20',
  paused: 'bg-amber-500/10 text-amber-400 border-amber-500/20',
  closed: 'bg-gray-500/10 text-gray-400 border-gray-500/20',
  draft:  'bg-violet-500/10 text-violet-300 border-violet-500/20',
}

function daysAgo(dateStr) {
  const diff = Math.round((Date.now() - new Date(dateStr).getTime()) / 86400000)
  if (diff <= 0) return 'today'
  if (diff === 1) return '1 day ago'
  return `${diff} days ago`
}

export default function RecruiterDashboard() {
  const { recruiter } = useRecruiter()
  const [stats, setStats] = useState(null)
  const [jobs, setJobs] = useState([])
  const [applicants, setApplicants] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([fetchRecruiterStats(), fetchRecruiterJobs(), fetchApplicants()])
      .then(([s, j, a]) => { setStats(s); setJobs(j); setApplicants(a) })
      .finally(() => setLoading(false))
  }, [])

  const applicantsByJob = (jobId) => applicants.filter(a => a.jobId === jobId)

  const recentApplicants = [...applicants]
    .sort((a, b) => new Date(b.appliedDate) - new Date(a.appliedDate))
    .slice(0, 5)

  const statCards = stats ? [
    { label: 'Active Jobs',     value: stats.activeJobs,     icon: Briefcase,    color: 'text-cyan-400',    border: 'border-cyan-500/20',    to: '/recruiter/jobs' },
    { label: 'Total Applicants',value: stats.totalApplicants,icon: Users,        color: 'text-violet-300',  border: 'border-violet-500/20',  to: '/recruiter/applicants' },
    { label: 'Interviews',      value: stats.interviews,     icon: CalendarClock,color: 'text-amber-400',   border: 'border-amber-500/20',   to: '/recruiter/applicants' },
    { label: 'Hires',           value: stats.hires,          icon: Trophy,       color: 'text-emerald-400', border: 'border-emerald-500/20', to: '/recruiter/applicants' },
  ] : []

  const funnelStages = ['new', 'shortlisted', 'interview', 'offer', 'hired']
  const funnelMax = stats ? Math.max(1, ...funnelStages.map(s => stats.byStage?.[s] || 0)) : 1

  if (loading) {
    return (
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[0,1,2,3].map(i => <div key={i} className="glass-card rounded-2xl h-28 animate-pulse" />)}
      </div>
    )
  }

  return (
    <div className="space-y-6 animate-fade-up">
      {/* Greeting */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h2 className="text-xl font-black text-white">Welcome back, {recruiter?.name?.split(' ')[0] || 'Recruiter'} 👋</h2>
          <p className="text-[13px] text-gray-500 mt-0.5">Here's what's happening with your hiring today.</p>
        </div>
        <div className="flex items-center gap-2">
          <Link to="/recruiter/candidates" className="flex items-center gap-1.5 px-4 py-2.5 text-[12.5px] font-semibold text-gray-300 border border-white/10 rounded-full hover:border-brand-cyan/30 hover:text-brand-cyan transition-all">
            <Search size={15} /> Find Candidates
          </Link>
          <Link to="/recruiter/post-job" className="flex items-center gap-1.5 px-4 py-2.5 text-[12.5px] font-bold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">
            <PlusCircle size={15} /> Post a Job
          </Link>
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map(({ label, value, icon: Icon, color, border, to }) => (
          <Link key={label} to={to} className="glass-card rounded-2xl p-5 hover:-translate-y-1 transition-all group">
            <div className="flex items-center justify-between mb-3">
              <div className={`w-11 h-11 rounded-xl bg-white/5 ${border} border flex items-center justify-center`}>
                <Icon size={19} className={color} />
              </div>
              <ArrowUpRight size={16} className="text-gray-600 group-hover:text-brand-cyan transition-colors" />
            </div>
            <p className="text-3xl font-black text-white">{value}</p>
            <p className="text-[12px] text-gray-500 mt-0.5">{label}</p>
          </Link>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Job performance */}
        <section className="lg:col-span-2 glass-card rounded-2xl p-6">
          <div className="flex items-center justify-between mb-5">
            <h3 className="text-[15px] font-bold text-white">Job Performance</h3>
            <Link to="/recruiter/jobs" className="text-[12px] text-brand-cyan font-semibold hover:text-brand-teal flex items-center gap-1 transition-colors">Manage all <ArrowRight size={12} /></Link>
          </div>

          {jobs.filter(j => j.status !== 'draft').slice(0, 5).map(job => {
            const apps = applicantsByJob(job.id)
            return (
              <Link key={job.id} to={`/recruiter/jobs/${job.id}/applicants`}
                    className="flex items-center gap-4 py-3.5 border-b border-white/5 last:border-0 hover:bg-white/[0.02] -mx-6 px-6 transition-colors group">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <p className="text-[13.5px] font-bold text-gray-200 group-hover:text-brand-cyan transition-colors truncate">{job.title}</p>
                    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border capitalize ${STATUS_STYLE[job.status]}`}>{job.status}</span>
                  </div>
                  <div className="flex items-center gap-4 text-[11.5px] text-gray-500">
                    <span className="flex items-center gap-1"><Eye size={12} /> {job.views.toLocaleString()} views</span>
                    <span className="flex items-center gap-1"><Users size={12} /> {apps.length} applicants</span>
                    <span className="hidden sm:flex items-center gap-1"><Clock size={12} /> {daysAgo(job.postedDate)}</span>
                  </div>
                </div>
                <div className="text-right shrink-0">
                  <p className="text-lg font-black text-white">{apps.filter(a => a.stage === 'new').length}</p>
                  <p className="text-[10px] text-gray-500">new</p>
                </div>
                <ArrowRight size={14} className="text-gray-600 group-hover:text-brand-cyan group-hover:translate-x-0.5 transition-all shrink-0" />
              </Link>
            )
          })}
          {jobs.filter(j => j.status !== 'draft').length === 0 && (
            <p className="text-[13px] text-gray-500 py-6 text-center">No published jobs yet. <Link to="/recruiter/post-job" className="text-brand-cyan font-semibold">Post one →</Link></p>
          )}
        </section>

        {/* Right column */}
        <div className="space-y-6">
          {/* Pipeline funnel */}
          <section className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-bold text-white mb-4">Hiring Funnel</h3>
            <div className="space-y-3">
              {funnelStages.map(stageId => {
                const stage = PIPELINE_STAGES.find(s => s.id === stageId)
                const count = stats.byStage?.[stageId] || 0
                return (
                  <div key={stageId}>
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[12px] text-gray-400 font-medium">{stage.label}</span>
                      <span className="text-[12px] font-bold text-white">{count}</span>
                    </div>
                    <div className="h-2 rounded-full bg-white/5 overflow-hidden">
                      <div className={`h-full rounded-full ${stage.dot} transition-all`} style={{ width: `${(count / funnelMax) * 100}%` }} />
                    </div>
                  </div>
                )
              })}
            </div>
          </section>

          {/* Recent applicants */}
          <section className="glass-card rounded-2xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-[15px] font-bold text-white">Recent Applicants</h3>
              <Link to="/recruiter/applicants" className="text-[12px] text-brand-cyan font-semibold hover:text-brand-teal transition-colors">View all</Link>
            </div>
            <div className="space-y-3">
              {recentApplicants.map(app => {
                const stage = PIPELINE_STAGES.find(s => s.id === app.stage)
                return (
                  <div key={app.id} className="flex items-center gap-3">
                    <div className={`${app.candidate.color} w-9 h-9 rounded-xl flex items-center justify-center text-white font-bold text-[11px] shrink-0`}>{app.candidate.initials}</div>
                    <div className="min-w-0 flex-1">
                      <p className="text-[12.5px] font-bold text-gray-200 truncate">{app.candidate.name}</p>
                      <p className="text-[11px] text-gray-500 truncate">{app.job?.title}</p>
                    </div>
                    <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full border ${stage.color} shrink-0`}>{stage.label}</span>
                  </div>
                )
              })}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
