import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Phone, Building2, Eye, EyeOff, UserPlus, ArrowRight, ArrowLeft, Briefcase, CheckCircle2 } from 'lucide-react'
import { useRecruiter } from '../../context/RecruiterContext'

export default function RecruiterRegisterPage() {
  const { register, isRecruiterLoggedIn } = useRecruiter()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', phone: '', company: '', role: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [agreed, setAgreed] = useState(false)

  if (isRecruiterLoggedIn) { navigate('/recruiter/dashboard', { replace: true }); return null }

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.name.trim()) { setError('Your name is required'); return }
    if (!form.email.trim()) { setError('Work email is required'); return }
    if (!form.company.trim()) { setError('Company name is required'); return }
    if (!form.password.trim() || form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (!agreed) { setError('Please agree to the Terms of Use'); return }
    setLoading(true)
    try {
      await register(form)
      navigate('/recruiter/dashboard', { replace: true })
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  const benefits = [
    'Post your first job free',
    'Search 6 crore+ candidate profiles',
    'Manage applicants with a built-in ATS',
    'Track hiring analytics in real time',
  ]

  return (
    <div className="min-h-screen bg-brand-mist bg-mesh flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl">
        <Link to="/recruiter" className="flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-brand-cyan transition-colors mb-5">
          <ArrowLeft size={14} /> Back to employer home
        </Link>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div className="hidden lg:block animate-fade-up">
            <div className="flex items-center gap-2 mb-6">
              <div className="w-9 h-9 bg-gradient-to-br from-violet-500 to-brand-cyan rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Briefcase size={18} className="text-white" />
              </div>
              <span className="text-2xl font-black"><span className="text-brand-cyan">Naukri</span><span className="text-white">Vault</span></span>
              <span className="px-2 py-0.5 text-[9px] font-bold tracking-wider text-violet-300 uppercase bg-violet-500/10 border border-violet-500/20 rounded-full">Employers</span>
            </div>
            <h2 className="text-3xl font-black text-white leading-tight mb-4">
              Start hiring with<br /><span className="text-gradient">NaukriVault for Employers</span>
            </h2>
            <p className="text-gray-400 text-[15px] mb-8 leading-relaxed">Join 5 lakh+ recruiters reaching India's largest pool of active job seekers.</p>
            <div className="space-y-4">
              {benefits.map(b => (
                <div key={b} className="flex items-center gap-3">
                  <div className="w-8 h-8 bg-emerald-500/10 border border-emerald-500/20 rounded-xl flex items-center justify-center shrink-0"><CheckCircle2 size={16} className="text-emerald-400" /></div>
                  <span className="text-[14px] text-gray-300 font-medium">{b}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="glass-card rounded-2xl overflow-hidden animate-fade-up delay-200">
            <div className="px-8 pt-7 pb-5 bg-gradient-to-br from-brand-dark to-brand-card border-b border-white/5">
              <h1 className="text-white font-bold text-xl">Create Employer Account</h1>
              <p className="text-gray-400 text-sm mt-1">Set up your hiring workspace in under a minute.</p>
            </div>

            <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
              {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[13px] text-red-400 font-medium">{error}</div>}

              <div>
                <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Full Name*</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="text" value={form.name} onChange={e => update('name', e.target.value)}
                         placeholder="Priya Nair" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Company*</label>
                  <div className="relative">
                    <Building2 size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                    <input type="text" value={form.company} onChange={e => update('company', e.target.value)}
                           placeholder="Acme Corp" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                  </div>
                </div>
                <div>
                  <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Your Role</label>
                  <input type="text" value={form.role} onChange={e => update('role', e.target.value)}
                         placeholder="HR Manager" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Work Email*</label>
                <div className="relative">
                  <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                         placeholder="priya@company.com" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Mobile Number</label>
                <div className="relative">
                  <Phone size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="tel" value={form.phone} onChange={e => update('phone', e.target.value)}
                         placeholder="+91 98765 43210" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Password*</label>
                <div className="relative">
                  <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type={showPwd ? 'text' : 'password'} value={form.password} onChange={e => update('password', e.target.value)}
                         placeholder="Min 6 characters"
                         className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                  <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                    {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                  </button>
                </div>
              </div>

              <label className="flex items-start gap-2 cursor-pointer">
                <input type="checkbox" checked={agreed} onChange={e => setAgreed(e.target.checked)} className="rounded mt-0.5 bg-white/5 border-white/10" />
                <span className="text-[12px] text-gray-500 leading-relaxed">
                  I agree to the <button type="button" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Terms of Use</button> and <button type="button" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Privacy Policy</button>
                </span>
              </label>

              <button type="submit" disabled={loading}
                      className="w-full py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-full transition-all shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 hover:scale-[1.01] disabled:opacity-60 flex items-center justify-center gap-2">
                {loading ? <><span className="w-4 h-4 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin" /> Creating...</> : <><UserPlus size={16} /> Create Account</>}
              </button>
            </form>

            <div className="px-8 py-4 bg-white/[0.02] border-t border-white/5 text-center">
              <p className="text-[13px] text-gray-500">Already have an account? <Link to="/recruiter/login" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Login <ArrowRight size={12} className="inline" /></Link></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
