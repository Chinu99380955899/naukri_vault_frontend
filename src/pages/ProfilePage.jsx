import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  User, Mail, Phone, MapPin, Briefcase, GraduationCap, FileText,
  Edit3, CheckCircle2, Clock, XCircle, Calendar, ArrowRight,
  Bookmark, Settings, Shield, TrendingUp, Star, Eye, Plus, X,
  Award, ChevronRight, AlertCircle
} from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import { fetchApplications, fetchUserProfile, updateUserProfile, toggleSaveJob } from '../services/api'
import { JOBS_DATA } from '../data/mockData'
import LoadingSpinner from '../components/LoadingSpinner'

const STATUS_MAP = {
  applied:      { label:'Applied',      color:'bg-brand-cyan/10 text-brand-cyan border border-brand-cyan/20',     icon:Clock,        dotColor:'bg-brand-cyan'  },
  interviewing: { label:'Interviewing', color:'bg-amber-500/10 text-amber-400 border border-amber-500/20',      icon:Calendar,     dotColor:'bg-amber-500'   },
  offered:      { label:'Offer Received',color:'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20', icon:CheckCircle2, dotColor:'bg-emerald-500' },
  rejected:     { label:'Not Selected', color:'bg-red-500/10 text-red-400 border border-red-500/20',          icon:XCircle,      dotColor:'bg-red-500'     },
}

const TABS = [
  { id:'overview',     label:'Overview',      icon:User },
  { id:'applications', label:'Applications',  icon:FileText },
  { id:'saved',        label:'Saved Jobs',    icon:Bookmark },
  { id:'settings',     label:'Settings',      icon:Settings },
]

export default function ProfilePage() {
  const { isLoggedIn, user, refreshUser } = useAuth()
  const navigate = useNavigate()

  const [tab, setTab] = useState('overview')
  const [applications, setApplications] = useState([])
  const [profile, setProfile] = useState(null)
  const [loading, setLoading] = useState(true)
  const [editingSkill, setEditingSkill] = useState(false)
  const [newSkill, setNewSkill] = useState('')

  useEffect(() => {
    if (!isLoggedIn) { navigate('/login'); return }
    Promise.all([fetchApplications(), fetchUserProfile()])
      .then(([apps, prof]) => { setApplications(apps); setProfile(prof) })
      .finally(() => setLoading(false))
  }, [isLoggedIn, navigate])

  const savedJobs = (profile?.savedJobs || []).map(id => JOBS_DATA.find(j => j.id === id)).filter(Boolean)

  const statusCounts = {
    applied:      applications.filter(a => a.status === 'applied').length,
    interviewing: applications.filter(a => a.status === 'interviewing').length,
    offered:      applications.filter(a => a.status === 'offered').length,
    rejected:     applications.filter(a => a.status === 'rejected').length,
  }

  const addSkill = async () => {
    if (!newSkill.trim() || !profile) return
    const updated = { skills: [...(profile.skills || []), newSkill.trim()] }
    const p = await updateUserProfile(updated)
    setProfile(p)
    setNewSkill('')
    setEditingSkill(false)
    refreshUser()
  }

  const removeSkill = async (skill) => {
    if (!profile) return
    const updated = { skills: (profile.skills || []).filter(s => s !== skill) }
    const p = await updateUserProfile(updated)
    setProfile(p)
    refreshUser()
  }

  const unsaveJob = async (jobId) => {
    await toggleSaveJob(jobId)
    const p = await fetchUserProfile()
    setProfile(p)
    refreshUser()
  }

  if (loading) return <LoadingSpinner text="Loading your profile..." />
  if (!profile) return null

  return (
    <div className="min-h-screen bg-brand-mist">
      <header className="bg-brand-navy/50 border-b border-white/5">
        <div className="max-w-6xl mx-auto px-4">
          <div className="relative py-8">
            <div className="absolute inset-0 h-28 rounded-b-3xl opacity-80 bg-gradient-to-r from-brand-dark via-brand-card to-brand-dark" />
            <div className="relative flex flex-col sm:flex-row items-start sm:items-end gap-5 pt-12 sm:pt-10 animate-fade-up">
              <div className="w-20 h-20 bg-gradient-to-br from-brand-cyan to-brand-blue rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-xl shadow-brand-cyan/10 border-4 border-brand-navy">
                {profile.name?.charAt(0) || 'U'}
              </div>
              <div className="flex-1">
                <h1 className="text-xl font-black text-white">{profile.name}</h1>
                <p className="text-[14px] text-gray-400">{profile.title}</p>
                <div className="flex items-center gap-4 mt-1.5 text-[12px] text-gray-500">
                  <span className="flex items-center gap-1"><MapPin size={12} /> {profile.location}</span>
                  <span className="flex items-center gap-1"><Briefcase size={12} /> {profile.experience}</span>
                  <span className="flex items-center gap-1"><Mail size={12} /> {profile.email}</span>
                </div>
              </div>
              <div className="flex items-center gap-3 bg-brand-cyan/5 border border-brand-cyan/10 rounded-full px-4 py-2.5">
                <div className="relative w-10 h-10">
                  <svg className="w-10 h-10 -rotate-90" viewBox="0 0 36 36">
                    <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="rgba(255,255,255,0.05)" strokeWidth="3" />
                    <path d="M18 2.0845a 15.9155 15.9155 0 0 1 0 31.831a 15.9155 15.9155 0 0 1 0 -31.831" fill="none" stroke="#06b6d4" strokeWidth="3"
                          strokeDasharray={`${profile.profileCompletion}, 100`} strokeLinecap="round" />
                  </svg>
                  <span className="absolute inset-0 flex items-center justify-center text-[10px] font-black text-brand-cyan">{profile.profileCompletion}%</span>
                </div>
                <div><p className="text-[11px] text-brand-cyan font-bold">Profile Score</p><p className="text-[10px] text-gray-500">Complete to boost visibility</p></div>
              </div>
            </div>
          </div>

          <nav className="flex gap-0 overflow-x-auto no-scrollbar -mb-px">
            {TABS.map(t => {
              const Icon = t.icon
              return (
                <button key={t.id} onClick={() => setTab(t.id)}
                        className={`flex items-center gap-2 px-5 py-3.5 text-[13px] font-semibold border-b-2 transition-all whitespace-nowrap
                          ${tab === t.id ? 'text-brand-cyan border-brand-cyan' : 'text-gray-500 border-transparent hover:text-gray-300 hover:border-gray-600'}`}>
                  <Icon size={15} /> {t.label}
                  {t.id === 'applications' && applications.length > 0 && <span className="ml-1 text-[10px] bg-brand-cyan/10 text-brand-cyan font-bold px-1.5 py-0.5 rounded-full">{applications.length}</span>}
                </button>
              )
            })}
          </nav>
        </div>
      </header>

      <div className="max-w-6xl mx-auto px-4 py-6">

        {tab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {Object.entries(statusCounts).map(([key, count]) => {
                  const { label, dotColor } = STATUS_MAP[key]
                  return (
                    <button key={key} onClick={() => setTab('applications')}
                            className="glass-card rounded-xl p-4 hover:border-brand-cyan/20 transition-all text-left group">
                      <div className="flex items-center gap-2 mb-2">
                        <div className={`w-2 h-2 rounded-full ${dotColor}`} />
                        <span className="text-[11px] text-gray-500 font-medium">{label}</span>
                      </div>
                      <p className="text-2xl font-black text-white">{count}</p>
                    </button>
                  )
                })}
              </div>

              <section className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-3">
                  <h3 className="text-[15px] font-bold text-white">About Me</h3>
                  <button className="text-brand-cyan hover:bg-brand-cyan/10 p-1.5 rounded-lg transition-colors"><Edit3 size={14} /></button>
                </div>
                <p className="text-[13px] text-gray-400 leading-relaxed">{profile.summary}</p>
              </section>

              <section className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-bold text-white">Skills</h3>
                  <button onClick={() => setEditingSkill(true)} className="text-brand-cyan hover:bg-brand-cyan/10 p-1.5 rounded-lg transition-colors"><Plus size={14} /></button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {(profile.skills || []).map(skill => (
                    <span key={skill} className="group relative px-3 py-1.5 bg-brand-cyan/10 text-brand-cyan text-[12px] font-semibold rounded-full border border-brand-cyan/20">
                      {skill}
                      <button onClick={() => removeSkill(skill)} className="absolute -top-1.5 -right-1.5 w-4 h-4 bg-red-500 text-white rounded-full items-center justify-center text-[8px] hidden group-hover:flex"><X size={8} /></button>
                    </span>
                  ))}
                  {editingSkill && (
                    <div className="flex items-center gap-2">
                      <input value={newSkill} onChange={e => setNewSkill(e.target.value)} onKeyDown={e => e.key === 'Enter' && addSkill()}
                             placeholder="Add skill..." autoFocus
                             className="px-3 py-1.5 bg-white/5 border border-brand-cyan/30 rounded-xl text-[12px] text-gray-200 outline-none w-28 placeholder-gray-500" />
                      <button onClick={addSkill} className="px-2 py-1.5 bg-brand-cyan text-brand-navy rounded-lg text-[11px] font-bold">Add</button>
                      <button onClick={() => setEditingSkill(false)} className="text-gray-500 hover:text-gray-300 transition-colors"><X size={14} /></button>
                    </div>
                  )}
                </div>
              </section>

              <section className="glass-card rounded-2xl p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-[15px] font-bold text-white">Recent Applications</h3>
                  <button onClick={() => setTab('applications')} className="text-[12px] text-brand-cyan font-semibold hover:text-brand-teal flex items-center gap-1 transition-colors">View all <ArrowRight size={12} /></button>
                </div>
                {applications.slice(0, 3).map(app => {
                  const st = STATUS_MAP[app.status]
                  return (
                    <Link key={app.id} to={`/job/${app.jobId}`} className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0 hover:bg-white/[0.02] -mx-6 px-6 transition-colors">
                      <div className={`${app.job?.color || 'bg-gray-600'} w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0`}>{app.job?.initials || '?'}</div>
                      <div className="flex-1 min-w-0">
                        <p className="text-[13px] font-bold text-gray-200 truncate">{app.job?.title || 'Unknown Job'}</p>
                        <p className="text-[12px] text-gray-500">{app.job?.company || ''}</p>
                      </div>
                      <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${st.color} shrink-0`}>{st.label}</span>
                      <ChevronRight size={14} className="text-gray-600 shrink-0" />
                    </Link>
                  )
                })}
              </section>
            </div>

            <div className="space-y-5">
              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-[14px] font-bold text-white mb-4">Quick Info</h3>
                <div className="space-y-3">
                  {[
                    { icon: Mail, label: 'Email', value: profile.email },
                    { icon: Phone, label: 'Phone', value: profile.phone },
                    { icon: MapPin, label: 'Location', value: profile.location },
                    { icon: Briefcase, label: 'Experience', value: profile.experience },
                    { icon: GraduationCap, label: 'Education', value: profile.education },
                  ].map(({ icon: Icon, label, value }) => (
                    <div key={label} className="flex items-start gap-3">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center shrink-0 border border-white/5"><Icon size={14} className="text-brand-cyan" /></div>
                      <div><p className="text-[10.5px] text-gray-500 font-medium">{label}</p><p className="text-[12.5px] text-gray-300 font-medium">{value}</p></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-gradient-to-br from-brand-dark to-brand-card rounded-2xl p-5 border border-white/5">
                <div className="flex items-center gap-2 mb-3"><Award size={18} className="text-brand-cyan" /><span className="font-bold text-[14px] text-white">Upgrade to Premium</span></div>
                <p className="text-[12px] text-gray-400 leading-relaxed mb-4">Get highlighted profile, priority in search results, and direct recruiter access.</p>
                <button className="w-full py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[12px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Upgrade Now</button>
              </div>
            </div>
          </div>
        )}

        {tab === 'applications' && (
          <div className="space-y-4">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[13px] text-gray-400 font-medium">Filter:</span>
              {['all', 'applied', 'interviewing', 'offered', 'rejected'].map(f => (
                <button key={f} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-full text-[12px] font-medium text-gray-400 hover:border-brand-cyan/20 hover:text-brand-cyan transition-all capitalize">
                  {f === 'all' ? 'All' : STATUS_MAP[f]?.label || f}
                </button>
              ))}
            </div>

            {applications.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5"><FileText size={28} className="text-gray-500" /></div>
                <h3 className="text-lg font-bold text-gray-300 mb-2">No applications yet</h3>
                <p className="text-gray-500 text-sm mb-6">Start applying to jobs to track your progress here.</p>
                <Link to="/jobs" className="px-6 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold rounded-full transition-all inline-flex items-center gap-2">Browse Jobs <ArrowRight size={16} /></Link>
              </div>
            ) : (
              applications.map(app => {
                const st = STATUS_MAP[app.status]
                const StIcon = st.icon
                return (
                  <article key={app.id} className="glass-card rounded-2xl p-5 hover:border-brand-cyan/20 transition-all">
                    <div className="flex items-start gap-4">
                      <div className={`${app.job?.color || 'bg-gray-600'} w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0 shadow-lg`}>{app.job?.initials || '?'}</div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-3">
                          <div>
                            <Link to={`/job/${app.jobId}`} className="text-[15px] font-bold text-gray-200 hover:text-brand-cyan transition-colors">{app.job?.title || 'Unknown Job'}</Link>
                            <p className="text-[13px] text-gray-500 mt-0.5">{app.job?.company || ''}</p>
                          </div>
                          <span className={`text-[11px] font-bold px-3 py-1 rounded-full flex items-center gap-1.5 ${st.color} shrink-0`}><StIcon size={12} /> {st.label}</span>
                        </div>
                        <div className="flex items-center gap-4 mt-3 text-[12px] text-gray-500">
                          <span className="flex items-center gap-1"><Calendar size={12} /> Applied: {app.appliedDate}</span>
                          <span className="flex items-center gap-1"><Clock size={12} /> Updated: {app.lastUpdate}</span>
                        </div>
                        {app.status === 'interviewing' && app.interviewDate && (
                          <div className="mt-3 p-3 bg-amber-500/5 border border-amber-500/10 rounded-xl flex items-center gap-2">
                            <AlertCircle size={14} className="text-amber-400 shrink-0" />
                            <p className="text-[12px] text-amber-400 font-medium">Interview scheduled: {app.interviewDate} at {app.interviewTime}</p>
                          </div>
                        )}
                        {app.status === 'offered' && app.offerExpiry && (
                          <div className="mt-3 p-3 bg-emerald-500/5 border border-emerald-500/10 rounded-xl flex items-center gap-2">
                            <CheckCircle2 size={14} className="text-emerald-400 shrink-0" />
                            <p className="text-[12px] text-emerald-400 font-medium">Offer expires: {app.offerExpiry}</p>
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        )}

        {tab === 'saved' && (
          <div>
            {savedJobs.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center">
                <div className="w-16 h-16 bg-white/5 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-white/5"><Bookmark size={28} className="text-gray-500" /></div>
                <h3 className="text-lg font-bold text-gray-300 mb-2">No saved jobs</h3>
                <p className="text-gray-500 text-sm mb-6">Save jobs while browsing to review them later.</p>
                <Link to="/jobs" className="px-6 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold rounded-full transition-all inline-flex items-center gap-2">Browse Jobs <ArrowRight size={16} /></Link>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {savedJobs.map(job => (
                  <article key={job.id} className="glass-card rounded-2xl p-5 hover:border-brand-cyan/20 transition-all">
                    <div className="flex items-start gap-3 mb-3">
                      <div className={`${job.color} w-11 h-11 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0`}>{job.initials}</div>
                      <div className="flex-1 min-w-0">
                        <Link to={`/job/${job.id}`} className="text-[14px] font-bold text-gray-200 hover:text-brand-cyan transition-colors">{job.title}</Link>
                        <p className="text-[12px] text-gray-500">{job.company}</p>
                        <div className="flex items-center gap-3 mt-1.5 text-[11px] text-gray-500">
                          <span>{job.experience}</span><span>{job.salaryDisplay}</span><span>{job.location}</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Link to={`/job/${job.id}`} className="flex-1 py-2 text-center text-[12px] font-semibold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Apply Now</Link>
                      <button onClick={() => unsaveJob(job.id)} className="px-3 py-2 text-[12px] font-semibold text-red-400 bg-red-500/10 rounded-full hover:bg-red-500/20 border border-red-500/10 transition-colors">Remove</button>
                    </div>
                  </article>
                ))}
              </div>
            )}
          </div>
        )}

        {tab === 'settings' && (
          <div className="max-w-2xl space-y-5">
            <section className="glass-card rounded-2xl p-6">
              <h3 className="text-[15px] font-bold text-white mb-4">Account Settings</h3>
              <div className="space-y-4">
                {[
                  { label:'Full Name', value:profile.name, type:'text' },
                  { label:'Email Address', value:profile.email, type:'email' },
                  { label:'Phone Number', value:profile.phone, type:'tel' },
                  { label:'Location', value:profile.location, type:'text' },
                  { label:'Job Title', value:profile.title, type:'text' },
                ].map(field => (
                  <div key={field.label}>
                    <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{field.label}</label>
                    <input type={field.type} defaultValue={field.value}
                           className="w-full px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[13px] text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors" />
                  </div>
                ))}
                <button className="px-6 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[13px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all mt-2">Save Changes</button>
              </div>
            </section>

            <section className="glass-card rounded-2xl p-6">
              <h3 className="text-[15px] font-bold text-white mb-4">Notification Preferences</h3>
              <div className="space-y-3">
                {['Email job alerts','SMS notifications','Application updates','Newsletter'].map(pref => (
                  <label key={pref} className="flex items-center justify-between cursor-pointer group">
                    <span className="text-[13px] text-gray-400">{pref}</span>
                    <div className="relative w-10 h-5 bg-brand-cyan rounded-full cursor-pointer">
                      <div className="absolute right-0.5 top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform" />
                    </div>
                  </label>
                ))}
              </div>
            </section>

            <section className="glass-card rounded-2xl p-6 border-red-500/10">
              <h3 className="text-[15px] font-bold text-red-400 mb-2">Danger Zone</h3>
              <p className="text-[13px] text-gray-500 mb-4">Once you delete your account, all data is permanently removed.</p>
              <button className="px-6 py-2.5 text-red-400 border border-red-500/20 font-bold text-[13px] rounded-full hover:bg-red-500/10 transition-colors">Delete Account</button>
            </section>
          </div>
        )}
      </div>
    </div>
  )
}
