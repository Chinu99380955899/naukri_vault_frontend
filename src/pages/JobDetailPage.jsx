import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  Briefcase, MapPin, IndianRupee, Clock, Star, Building2,
  ArrowRight, Bookmark, BookmarkCheck, Share2, Users, ChevronRight,
  Zap, CheckCircle2, Calendar, Monitor, Home, Wifi, ArrowLeft, ExternalLink
} from 'lucide-react'
import { fetchJobById, applyToJob, toggleSaveJob } from '../services/api'
import { useAuth } from '../context/AuthContext'
import LoadingSpinner from '../components/LoadingSpinner'

function WorkModeBadge({ mode }) {
  const map = { 'Remote': 'bg-green-500/10 text-green-400 border-green-500/20', 'Hybrid': 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/20', 'Work from office': 'bg-orange-500/10 text-orange-400 border-orange-500/20' }
  const icons = { 'Remote': Wifi, 'Hybrid': Home, 'Work from office': Monitor }
  const Icon = icons[mode] || Monitor
  return (
    <span className={`text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 border ${map[mode] || 'bg-white/5 text-gray-400 border-white/10'}`}>
      <Icon size={12} /> {mode}
    </span>
  )
}

export default function JobDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { isLoggedIn } = useAuth()

  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [saved, setSaved] = useState(false)
  const [applying, setApplying] = useState(false)
  const [applied, setApplied] = useState(false)
  const [showShare, setShowShare] = useState(false)

  useEffect(() => {
    setLoading(true)
    setError(null)
    fetchJobById(id)
      .then(d => { setData(d); setSaved(false) })
      .catch(() => setError('Job not found'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { window.scrollTo(0, 0) }, [id])

  const handleApply = async () => {
    if (!isLoggedIn) { navigate('/login'); return }
    setApplying(true)
    try {
      await applyToJob(data.job.id)
      setApplied(true)
    } catch (err) {
      if (err.message?.includes('Already')) setApplied(true)
    } finally { setApplying(false) }
  }

  const handleSave = async () => {
    setSaved(v => !v)
    if (isLoggedIn) { try { await toggleSaveJob(data.job.id) } catch {} }
  }

  if (loading) return <LoadingSpinner text="Loading job details..." />
  if (error || !data) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"><Briefcase size={28} className="text-red-400" /></div>
      <h2 className="text-xl font-bold text-white mb-2">Job Not Found</h2>
      <p className="text-gray-500 mb-6">The job you're looking for may have been removed or doesn't exist.</p>
      <Link to="/jobs" className="px-6 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold rounded-full transition-all inline-flex items-center gap-2"><ArrowLeft size={16} /> Browse Jobs</Link>
    </div>
  )

  const { job, similarJobs } = data

  return (
    <div className="min-h-screen bg-brand-mist">
      <div className="bg-brand-navy/50 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center gap-2 text-[11px] text-gray-500">
          <Link to="/" className="hover:text-brand-cyan transition-colors">Home</Link><ChevronRight size={10} />
          <Link to="/jobs" className="hover:text-brand-cyan transition-colors">Jobs</Link><ChevronRight size={10} />
          <span className="text-gray-400 font-medium truncate">{job.title}</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-6">
        <div className="flex flex-col lg:flex-row gap-6">

          <section className="flex-1 min-w-0">
            <article className="glass-card rounded-2xl overflow-hidden mb-5 animate-fade-up">
              <div className="h-1 bg-gradient-to-r from-brand-cyan via-brand-blue to-purple-500" />
              <div className="p-6">
                <div className="flex items-start justify-between gap-4 mb-5">
                  <div className="flex items-start gap-4">
                    <div className={`${job.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-lg`}>{job.initials}</div>
                    <div>
                      <div className="flex items-center gap-2 flex-wrap mb-1">
                        {job.isNew && <span className="text-[10px] font-bold bg-green-500/20 text-green-400 px-2 py-0.5 rounded-full flex items-center gap-1 border border-green-500/20"><Zap size={9} className="fill-green-400" /> NEW</span>}
                        {job.isHot && <span className="text-[10px] font-bold bg-orange-500/20 text-orange-400 px-2 py-0.5 rounded-full border border-orange-500/20">HOT</span>}
                      </div>
                      <h1 className="text-xl sm:text-2xl font-black text-white leading-tight mb-1">{job.title}</h1>
                      <Link to={`/company/${job.companyId}`} className="text-[14px] text-brand-cyan font-semibold hover:text-brand-teal transition-colors">{job.company}</Link>
                      <div className="flex items-center gap-2 mt-1">
                        <div className="flex items-center gap-0.5">
                          {[1,2,3,4,5].map(s => <Star key={s} size={13} className={s <= Math.round(job.rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />)}
                        </div>
                        <span className="text-[12px] text-gray-500">{job.rating} ({job.reviews?.toLocaleString()} reviews)</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <button onClick={handleSave}
                            className={`w-10 h-10 rounded-full flex items-center justify-center transition-all border ${saved ? 'bg-brand-cyan/10 border-brand-cyan/20 text-brand-cyan' : 'bg-white/5 border-white/10 text-gray-500 hover:border-brand-cyan/20 hover:text-brand-cyan'}`}>
                      {saved ? <BookmarkCheck size={18} className="fill-current" /> : <Bookmark size={18} />}
                    </button>
                    <div className="relative">
                      <button onClick={() => setShowShare(!showShare)} className="w-10 h-10 rounded-full flex items-center justify-center transition-all border bg-white/5 border-white/10 text-gray-500 hover:border-brand-cyan/20 hover:text-brand-cyan">
                        <Share2 size={18} />
                      </button>
                      {showShare && (
                        <div className="absolute top-full right-0 mt-2 w-48 glass-card rounded-xl shadow-2xl py-2 z-10 animate-slideDown">
                          <button onClick={() => { navigator.clipboard?.writeText(window.location.href); setShowShare(false) }} className="w-full text-left px-4 py-2 text-[13px] text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">Copy link</button>
                          <button onClick={() => setShowShare(false)} className="w-full text-left px-4 py-2 text-[13px] text-gray-400 hover:bg-brand-cyan/10 hover:text-brand-cyan transition-colors">Share via email</button>
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-3 mb-5">
                  <div className="flex items-center gap-1.5 text-[13px] text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5"><Briefcase size={14} className="text-gray-500" />{job.experience}</div>
                  <div className="flex items-center gap-1.5 text-[13px] text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5"><IndianRupee size={14} className="text-gray-500" />{job.salaryDisplay}</div>
                  <div className="flex items-center gap-1.5 text-[13px] text-gray-400 bg-white/5 px-3 py-1.5 rounded-full border border-white/5"><MapPin size={14} className="text-gray-500" />{job.location}</div>
                  <WorkModeBadge mode={job.workMode} />
                </div>

                <div className="flex items-center gap-3 mb-5">
                  {applied ? (
                    <div className="flex items-center gap-2 px-6 py-3 bg-emerald-500/10 text-emerald-400 font-bold text-[14px] rounded-full border border-emerald-500/20">
                      <CheckCircle2 size={18} /> Applied Successfully
                    </div>
                  ) : (
                    <button onClick={handleApply} disabled={applying}
                            className="px-8 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[14px] rounded-full transition-all shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 hover:scale-[1.01] disabled:opacity-60 flex items-center gap-2">
                      {applying ? <><span className="w-4 h-4 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin" /> Applying...</> : 'Apply Now'}
                    </button>
                  )}
                  <Link to={`/company/${job.companyId}`} className="px-6 py-3 border border-white/10 text-gray-300 font-semibold text-[14px] rounded-full hover:border-brand-cyan/20 hover:text-brand-cyan hover:bg-brand-cyan/5 transition-all flex items-center gap-2">
                    <Building2 size={16} /> View Company
                  </Link>
                </div>

                <div className="grid grid-cols-3 gap-3 p-4 bg-white/[0.03] rounded-xl border border-white/5">
                  <div className="text-center"><p className="text-lg font-black text-white">{job.applicants || 0}</p><p className="text-[11px] text-gray-500 font-medium">Applicants</p></div>
                  <div className="text-center"><p className="text-lg font-black text-white">{job.openings || 1}</p><p className="text-[11px] text-gray-500 font-medium">Openings</p></div>
                  <div className="text-center"><p className="text-lg font-black text-white">{job.postedDays}d</p><p className="text-[11px] text-gray-500 font-medium">Posted ago</p></div>
                </div>
              </div>
            </article>

            <article className="glass-card rounded-2xl p-6 mb-5 animate-fade-up delay-100">
              <h2 className="text-[16px] font-bold text-white mb-4">Job Description</h2>
              <div className="text-[13.5px] text-gray-400 leading-[1.8] whitespace-pre-line">{job.fullDescription || job.description}</div>
            </article>

            <article className="glass-card rounded-2xl p-6 mb-5 animate-fade-up delay-200">
              <h2 className="text-[16px] font-bold text-white mb-4">Required Skills</h2>
              <div className="flex flex-wrap gap-2">
                {job.tags.map(tag => (
                  <Link key={tag} to={`/jobs?q=${encodeURIComponent(tag)}`}
                        className="px-4 py-2 bg-brand-cyan/10 text-brand-cyan text-[13px] font-semibold rounded-full border border-brand-cyan/20 hover:bg-brand-cyan/20 transition-colors">{tag}</Link>
                ))}
              </div>
            </article>

            {similarJobs.length > 0 && (
              <article className="glass-card rounded-2xl p-6 animate-fade-up delay-300">
                <div className="flex items-center justify-between mb-5">
                  <h2 className="text-[16px] font-bold text-white">Similar Jobs</h2>
                  <Link to="/jobs" className="text-[13px] text-brand-cyan font-semibold hover:text-brand-teal flex items-center gap-1 transition-colors">View all <ArrowRight size={13} /></Link>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {similarJobs.map(sj => (
                    <Link key={sj.id} to={`/job/${sj.id}`}
                          className="group border border-white/5 rounded-xl p-4 hover:border-brand-cyan/20 hover:bg-white/[0.02] transition-all">
                      <div className="flex items-start gap-3">
                        <div className={`${sj.color} w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0`}>{sj.initials}</div>
                        <div className="min-w-0">
                          <p className="text-[13px] font-bold text-gray-200 group-hover:text-brand-cyan truncate transition-colors">{sj.title}</p>
                          <p className="text-[12px] text-gray-500">{sj.company}</p>
                          <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-500">
                            <span>{sj.experience}</span>
                            <span>{sj.salaryDisplay}</span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  ))}
                </div>
              </article>
            )}
          </section>

          <aside className="w-full lg:w-80 shrink-0 space-y-5">
            <div className="glass-card rounded-2xl p-5 animate-fade-up delay-100">
              <div className="flex items-center gap-3 mb-4">
                <div className={`${job.color} w-12 h-12 rounded-2xl flex items-center justify-center text-white font-extrabold text-sm shadow-lg`}>{job.initials}</div>
                <div>
                  <h3 className="text-[14px] font-bold text-white">{job.company}</h3>
                  <div className="flex items-center gap-1 mt-0.5">
                    {[1,2,3,4,5].map(s => <Star key={s} size={11} className={s <= Math.round(job.rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />)}
                    <span className="text-[11px] text-gray-500 ml-1">{job.rating}</span>
                  </div>
                </div>
              </div>
              <p className="text-[12px] text-gray-500 leading-relaxed mb-4">{job.description}</p>
              <Link to={`/company/${job.companyId}`} className="flex items-center justify-center gap-2 w-full py-2.5 text-[13px] font-semibold text-brand-cyan border border-brand-cyan/20 rounded-full hover:bg-brand-cyan/10 transition-colors">
                View Company <ExternalLink size={13} />
              </Link>
            </div>

            <div className="glass-card rounded-2xl p-5 animate-fade-up delay-200">
              <h3 className="text-[14px] font-bold text-white mb-4">Job Highlights</h3>
              <div className="space-y-3">
                {[
                  { icon: Briefcase,  label: 'Role',       value: job.title },
                  { icon: IndianRupee, label: 'Salary',    value: job.salaryDisplay },
                  { icon: MapPin,     label: 'Location',   value: job.location },
                  { icon: Calendar,   label: 'Posted',     value: `${job.postedDays} days ago` },
                  { icon: Users,      label: 'Applicants', value: `${job.applicants || 0} applied` },
                ].map(({ icon: Icon, label, value }) => (
                  <div key={label} className="flex items-center gap-3">
                    <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center shrink-0 border border-white/5"><Icon size={14} className="text-brand-cyan" /></div>
                    <div><p className="text-[10.5px] text-gray-500 font-medium">{label}</p><p className="text-[12.5px] text-gray-300 font-semibold">{value}</p></div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-amber-500/5 rounded-2xl border border-amber-500/10 p-5 animate-fade-up delay-300">
              <h3 className="text-[13px] font-bold text-amber-400 mb-2">Safety Tips</h3>
              <ul className="space-y-1.5 text-[11.5px] text-amber-400/80 leading-relaxed">
                <li>Never pay money to an employer</li>
                <li>Verify company details before sharing info</li>
                <li>Report suspicious job postings</li>
              </ul>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
