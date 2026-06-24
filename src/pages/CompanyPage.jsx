import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import {
  Star, MapPin, Building2, Users, Briefcase, Globe, Calendar,
  ArrowRight, ChevronRight, Heart, IndianRupee, Clock, ExternalLink,
  CheckCircle2
} from 'lucide-react'
import { fetchCompanyById } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function CompanyPage() {
  const { id } = useParams()
  const [data, setData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [activeTab, setActiveTab] = useState('overview')

  useEffect(() => {
    setLoading(true)
    fetchCompanyById(id)
      .then(d => setData(d))
      .catch(() => setError('Company not found'))
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => { window.scrollTo(0, 0) }, [id])

  if (loading) return <LoadingSpinner text="Loading company..." />
  if (error || !data) return (
    <div className="max-w-2xl mx-auto px-4 py-20 text-center">
      <div className="w-16 h-16 bg-red-500/10 rounded-2xl flex items-center justify-center mx-auto mb-4"><Building2 size={28} className="text-red-400" /></div>
      <h2 className="text-xl font-bold text-white mb-2">Company Not Found</h2>
      <p className="text-gray-500 mb-6">This company page may no longer be available.</p>
      <Link to="/companies" className="px-6 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold rounded-full transition-all">Browse Companies</Link>
    </div>
  )

  const { company, jobs } = data

  return (
    <div className="min-h-screen bg-brand-mist">
      <div className="bg-brand-navy/50 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center gap-2 text-[11px] text-gray-500">
          <Link to="/" className="hover:text-brand-cyan transition-colors">Home</Link><ChevronRight size={10} />
          <Link to="/companies" className="hover:text-brand-cyan transition-colors">Companies</Link><ChevronRight size={10} />
          <span className="text-gray-400 font-medium">{company.name}</span>
        </div>
      </div>

      <header className="bg-brand-navy/50 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-8">
          <div className="flex flex-col sm:flex-row items-start gap-5 animate-fade-up">
            <div className={`${company.color} w-20 h-20 rounded-2xl flex items-center justify-center text-white text-2xl font-black shadow-lg shrink-0`}>{company.initials}</div>
            <div className="flex-1">
              <div className="flex items-center gap-3 flex-wrap mb-1">
                <h1 className="text-2xl font-black text-white">{company.name}</h1>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full ${company.badgeColor}`}>{company.badge}</span>
              </div>
              <p className="text-[14px] text-gray-500 mb-2">{company.industry}</p>
              <div className="flex items-center gap-2 mb-3">
                <div className="flex items-center gap-0.5">
                  {[1,2,3,4,5].map(s => <Star key={s} size={14} className={s <= Math.round(company.rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />)}
                </div>
                <span className="text-[13px] font-bold text-gray-300">{company.rating}</span>
                <span className="text-[12px] text-gray-500">({company.reviews.toLocaleString()} reviews)</span>
              </div>
              <div className="flex items-center gap-4 text-[12px] text-gray-500 flex-wrap">
                <span className="flex items-center gap-1.5"><Building2 size={13} /> {company.headquarters}</span>
                <span className="flex items-center gap-1.5"><Users size={13} /> {company.employees} employees</span>
                <span className="flex items-center gap-1.5"><Calendar size={13} /> Founded {company.founded}</span>
                <span className="flex items-center gap-1.5"><Globe size={13} /> {company.website}</span>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button className="px-5 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[13px] rounded-full shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 transition-all flex items-center gap-2">
                <Heart size={14} /> Follow
              </button>
            </div>
          </div>

          <nav className="flex gap-0 mt-6 -mb-px overflow-x-auto no-scrollbar">
            {[
              { id:'overview', label:'Overview' },
              { id:'jobs', label:`Jobs (${jobs.length})` },
              { id:'benefits', label:'Benefits' },
            ].map(t => (
              <button key={t.id} onClick={() => setActiveTab(t.id)}
                      className={`px-5 py-3 text-[13px] font-semibold border-b-2 transition-all whitespace-nowrap ${activeTab === t.id ? 'text-brand-cyan border-brand-cyan' : 'text-gray-500 border-transparent hover:text-gray-300'}`}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>
      </header>

      <div className="max-w-5xl mx-auto px-4 py-6">

        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 space-y-5">
              <section className="glass-card rounded-2xl p-6 animate-fade-up">
                <h2 className="text-[16px] font-bold text-white mb-4">About {company.name}</h2>
                <p className="text-[13.5px] text-gray-400 leading-[1.8]">{company.about}</p>
              </section>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {[
                  { label:'Open Jobs', value:company.jobs.toLocaleString(), icon:Briefcase, color:'text-cyan-400', border:'border-cyan-500/20' },
                  { label:'Reviews', value:company.reviews.toLocaleString(), icon:Star, color:'text-amber-400', border:'border-amber-500/20' },
                  { label:'Salaries', value:company.salaries.toLocaleString(), icon:IndianRupee, color:'text-emerald-400', border:'border-emerald-500/20' },
                  { label:'Rating', value:company.rating.toString(), icon:Star, color:'text-purple-400', border:'border-purple-500/20' },
                ].map(s => (
                  <div key={s.label} className="glass-card rounded-xl p-4 text-center">
                    <div className={`w-10 h-10 bg-white/5 ${s.border} border rounded-xl flex items-center justify-center mx-auto mb-2`}><s.icon size={18} className={s.color} /></div>
                    <p className="text-lg font-black text-white">{s.value}</p>
                    <p className="text-[11px] text-gray-500 font-medium">{s.label}</p>
                  </div>
                ))}
              </div>

              {jobs.length > 0 && (
                <section className="glass-card rounded-2xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <h2 className="text-[16px] font-bold text-white">Open Positions</h2>
                    <button onClick={() => setActiveTab('jobs')} className="text-[13px] text-brand-cyan font-semibold hover:text-brand-teal flex items-center gap-1 transition-colors">View all <ArrowRight size={13} /></button>
                  </div>
                  <div className="space-y-3">
                    {jobs.slice(0, 3).map(job => (
                      <Link key={job.id} to={`/job/${job.id}`} className="flex items-center gap-4 p-3 rounded-xl border border-white/5 hover:border-brand-cyan/20 hover:bg-white/[0.02] transition-all group">
                        <div className={`${job.color} w-10 h-10 rounded-xl flex items-center justify-center text-white font-bold text-xs shrink-0`}>{job.initials}</div>
                        <div className="flex-1 min-w-0">
                          <p className="text-[13px] font-bold text-gray-200 group-hover:text-brand-cyan truncate transition-colors">{job.title}</p>
                          <div className="flex items-center gap-3 text-[11px] text-gray-500 mt-0.5">
                            <span>{job.experience}</span><span>{job.salaryDisplay}</span><span>{job.location}</span>
                          </div>
                        </div>
                        <ArrowRight size={14} className="text-gray-600 group-hover:text-brand-cyan shrink-0 transition-colors" />
                      </Link>
                    ))}
                  </div>
                </section>
              )}
            </div>

            <aside className="space-y-5">
              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-[14px] font-bold text-white mb-4">Company Info</h3>
                <div className="space-y-3">
                  {[
                    { icon:Building2, label:'Headquarters', value:company.headquarters },
                    { icon:Users, label:'Employees', value:company.employees },
                    { icon:Calendar, label:'Founded', value:company.founded },
                    { icon:Globe, label:'Website', value:company.website },
                  ].map(({ icon:Icon, label, value }) => (
                    <div key={label} className="flex items-center gap-3">
                      <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center shrink-0 border border-white/5"><Icon size={14} className="text-brand-cyan" /></div>
                      <div><p className="text-[10.5px] text-gray-500 font-medium">{label}</p><p className="text-[12.5px] text-gray-300 font-medium">{value}</p></div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-[14px] font-bold text-white mb-3">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {company.tags.map(tag => <span key={tag} className="px-3 py-1.5 bg-brand-cyan/10 text-brand-cyan text-[12px] font-semibold rounded-full border border-brand-cyan/20">{tag}</span>)}
                </div>
              </div>

              <div className="glass-card rounded-2xl p-5">
                <h3 className="text-[14px] font-bold text-white mb-3">Office Locations</h3>
                <div className="space-y-2">
                  {company.locations.map(loc => (
                    <div key={loc} className="flex items-center gap-2 text-[12px] text-gray-400"><MapPin size={12} className="text-brand-cyan" />{loc}</div>
                  ))}
                </div>
              </div>
            </aside>
          </div>
        )}

        {activeTab === 'jobs' && (
          <div className="space-y-3">
            {jobs.length === 0 ? (
              <div className="glass-card rounded-2xl p-12 text-center">
                <Briefcase size={32} className="text-gray-600 mx-auto mb-3" />
                <h3 className="text-lg font-bold text-gray-300">No open positions</h3>
                <p className="text-gray-500 text-sm mt-1">Check back later for new openings.</p>
              </div>
            ) : (
              jobs.map(job => (
                <Link key={job.id} to={`/job/${job.id}`} className="block glass-card rounded-2xl p-5 hover:-translate-y-0.5 transition-all duration-300 group">
                  <div className="flex items-start gap-4">
                    <div className={`${job.color} w-12 h-12 rounded-xl flex items-center justify-center text-white font-extrabold text-sm shrink-0`}>{job.initials}</div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-[15px] font-bold text-gray-200 group-hover:text-brand-cyan transition-colors">{job.title}</h3>
                      <div className="flex items-center gap-4 mt-1.5 text-[12px] text-gray-500">
                        <span className="flex items-center gap-1"><Briefcase size={12} /> {job.experience}</span>
                        <span className="flex items-center gap-1"><IndianRupee size={12} /> {job.salaryDisplay}</span>
                        <span className="flex items-center gap-1"><MapPin size={12} /> {job.location}</span>
                      </div>
                      <p className="text-[12px] text-gray-500 mt-2 line-clamp-1">{job.description}</p>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {job.tags.map(tag => <span key={tag} className="px-2 py-0.5 bg-white/5 text-gray-400 text-[10px] font-semibold rounded-full border border-white/5">{tag}</span>)}
                      </div>
                    </div>
                    <div className="shrink-0 flex flex-col items-end gap-2">
                      <span className="flex items-center gap-1 text-[11px] text-gray-500"><Clock size={11} /> {job.postedDays}d ago</span>
                      <span className="px-4 py-1.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy text-[12px] font-bold rounded-full group-hover:shadow-lg group-hover:shadow-brand-cyan/20 transition-all">Apply</span>
                    </div>
                  </div>
                </Link>
              ))
            )}
          </div>
        )}

        {activeTab === 'benefits' && (
          <section className="glass-card rounded-2xl p-6">
            <h2 className="text-[16px] font-bold text-white mb-5">Employee Benefits</h2>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-4">
              {company.benefits.map(benefit => (
                <div key={benefit} className="flex items-center gap-3 p-4 bg-emerald-500/5 rounded-xl border border-emerald-500/10">
                  <CheckCircle2 size={16} className="text-emerald-400 shrink-0" />
                  <span className="text-[13px] text-emerald-300 font-medium">{benefit}</span>
                </div>
              ))}
            </div>
          </section>
        )}
      </div>
    </div>
  )
}
