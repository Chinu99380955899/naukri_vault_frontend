import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import {
  Star, Building2, Briefcase, ArrowRight, Search, ChevronRight, Users
} from 'lucide-react'
import { fetchCompanies } from '../services/api'
import LoadingSpinner from '../components/LoadingSpinner'

export default function CompaniesPage() {
  const [companies, setCompanies] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchVal, setSearchVal] = useState('')

  useEffect(() => {
    fetchCompanies()
      .then(c => setCompanies(c))
      .finally(() => setLoading(false))
  }, [])

  const filtered = searchVal.trim()
    ? companies.filter(c => c.name.toLowerCase().includes(searchVal.toLowerCase()) || c.tags.some(t => t.toLowerCase().includes(searchVal.toLowerCase())))
    : companies

  if (loading) return <LoadingSpinner text="Loading companies..." />

  return (
    <div className="min-h-screen bg-brand-mist">
      <div className="bg-brand-navy/50 border-b border-white/5">
        <div className="max-w-5xl mx-auto px-4 py-2.5 flex items-center gap-2 text-[11px] text-gray-500">
          <Link to="/" className="hover:text-brand-cyan transition-colors">Home</Link><ChevronRight size={10} /><span className="text-gray-400 font-medium">Companies</span>
        </div>
      </div>

      <div className="max-w-5xl mx-auto px-4 py-8">
        <header className="text-center mb-8 animate-fade-up">
          <h1 className="text-3xl font-black text-white mb-2">Top Companies <span className="text-gradient">Hiring Now</span></h1>
          <p className="text-gray-500 text-[15px] mb-6">Discover great places to work and explore their open positions.</p>
          <div className="max-w-md mx-auto flex items-center bg-white/5 border border-white/10 rounded-full px-4 py-2.5 focus-within:border-brand-cyan/30 transition-colors">
            <Search size={16} className="text-gray-500 mr-2" />
            <input type="text" value={searchVal} onChange={e => setSearchVal(e.target.value)}
                   placeholder="Search companies..."
                   className="flex-1 text-[13px] text-gray-200 outline-none placeholder-gray-500 bg-transparent" />
          </div>
        </header>

        <div className="grid grid-cols-3 gap-4 mb-8">
          {[
            { label:'Companies Listed', value:'30,000+', icon:Building2, color:'text-cyan-400', border:'border-cyan-500/20' },
            { label:'Active Job Listings', value:'75,000+', icon:Briefcase, color:'text-emerald-400', border:'border-emerald-500/20' },
            { label:'Employee Reviews', value:'5 Cr+', icon:Users, color:'text-purple-400', border:'border-purple-500/20' },
          ].map(s => (
            <div key={s.label} className="glass-card rounded-xl p-4 flex items-center gap-3">
              <div className={`w-10 h-10 bg-white/5 ${s.border} border rounded-xl flex items-center justify-center`}><s.icon size={18} className={s.color} /></div>
              <div><p className="text-lg font-black text-white">{s.value}</p><p className="text-[11px] text-gray-500">{s.label}</p></div>
            </div>
          ))}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((company, i) => (
            <Link key={company.id} to={`/company/${company.id}`}
                  className="group glass-card rounded-2xl p-5 hover:-translate-y-1 transition-all duration-300 animate-fade-up"
                  style={{ animationDelay: `${i * 60}ms` }}>
              <div className="flex items-start gap-4 mb-4">
                <div className={`${company.color} w-14 h-14 rounded-2xl flex items-center justify-center text-white font-extrabold text-lg shrink-0 shadow-lg`}>{company.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <h3 className="font-bold text-white text-[15px] truncate group-hover:text-brand-cyan transition-colors">{company.name}</h3>
                  </div>
                  <span className={`text-[9.5px] font-bold px-2 py-0.5 rounded-full ${company.badgeColor}`}>{company.badge}</span>
                  <div className="flex items-center gap-1 mt-1.5">
                    {[1,2,3,4,5].map(s => <Star key={s} size={12} className={s <= Math.round(company.rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />)}
                    <span className="text-[11px] text-gray-500 ml-1">{company.rating} ({company.reviews.toLocaleString()})</span>
                  </div>
                </div>
              </div>

              <p className="text-[12.5px] text-gray-500 leading-relaxed mb-4 line-clamp-2">{company.description}</p>

              <div className="flex flex-wrap gap-1.5 mb-4">
                {company.tags.map(tag => <span key={tag} className="px-2.5 py-0.5 bg-white/5 text-gray-400 text-[11px] font-semibold rounded-full border border-white/5">{tag}</span>)}
              </div>

              <div className="flex items-center justify-between pt-3 border-t border-white/5">
                <div className="flex items-center gap-1.5 text-[12.5px] text-gray-500">
                  <Briefcase size={13} className="text-brand-cyan" />
                  <span className="font-bold text-white">{company.jobs.toLocaleString()}</span> open jobs
                </div>
                <span className="flex items-center gap-1 text-[12.5px] font-semibold text-brand-cyan group-hover:translate-x-1 transition-transform">
                  View <ArrowRight size={12} />
                </span>
              </div>
            </Link>
          ))}
        </div>

        {filtered.length === 0 && (
          <div className="text-center py-12">
            <Building2 size={40} className="text-gray-600 mx-auto mb-3" />
            <p className="text-gray-500">No companies match your search.</p>
          </div>
        )}
      </div>
    </div>
  )
}
