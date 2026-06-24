import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, User, Phone, Eye, EyeOff, UserPlus, ArrowRight, Briefcase, CheckCircle2 } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function RegisterPage() {
  const { register, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState({ firstName: '', lastName: '', email: '', phone: '', password: '' })
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [agreed, setAgreed] = useState(false)

  if (isLoggedIn) { navigate('/profile'); return null }

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!form.firstName.trim()) { setError('First name is required'); return }
    if (!form.email.trim()) { setError('Email is required'); return }
    if (!form.password.trim() || form.password.length < 6) { setError('Password must be at least 6 characters'); return }
    if (!agreed) { setError('Please agree to the Terms of Use'); return }
    setLoading(true)
    try {
      await register(form)
      navigate('/profile')
    } catch (err) {
      setError(err.message || 'Registration failed')
    } finally { setLoading(false) }
  }

  const benefits = ['Access job listings','Track all your applications']

  return (
    <div className="min-h-[calc(100vh-64px)] bg-brand-mist bg-mesh flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">

        <div className="hidden lg:block animate-fade-up">
          <div className="flex items-center gap-1 mb-6">
            <div className="w-8 h-8 bg-brand-cyan/10 rounded-lg flex items-center justify-center border border-brand-cyan/20 mr-1">
              <span className="text-brand-cyan font-black text-[10px]">NV</span>
            </div>
            <span className="text-3xl font-black text-brand-cyan">Naukri</span>
            <span className="text-3xl font-black text-white">Vault</span>
          </div>
          <h2 className="text-3xl font-black text-white leading-tight mb-4">
            Create your account and<br /><span className="text-gradient">find your dream job</span>
          </h2>
          <p className="text-gray-400 text-[15px] mb-8 leading-relaxed">Join millions of job seekers who trust NaukriVault to discover great opportunities.</p>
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
            <div className="flex items-center gap-2 mb-3 lg:hidden">
              <Briefcase size={20} className="text-brand-cyan" />
              <span className="text-lg font-black text-brand-cyan">Naukri</span>
              <span className="text-lg font-black text-white">Vault</span>
            </div>
            <h1 className="text-white font-bold text-xl">Create Account</h1>
            <p className="text-gray-400 text-sm mt-1">It takes less than a minute to get started.</p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
            {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[13px] text-red-400 font-medium">{error}</div>}

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">First Name*</label>
                <div className="relative">
                  <User size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                  <input type="text" value={form.firstName} onChange={e => update('firstName', e.target.value)}
                         placeholder="Rahul" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                </div>
              </div>
              <div>
                <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Last Name</label>
                <input type="text" value={form.lastName} onChange={e => update('lastName', e.target.value)}
                       placeholder="Sharma" className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Email Address*</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type="email" value={form.email} onChange={e => update('email', e.target.value)}
                       placeholder="rahul@email.com" className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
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

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/5" /><span className="text-xs text-gray-600 font-medium">or</span><div className="flex-1 h-px bg-white/5" />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <button type="button" className="flex items-center justify-center gap-2 py-2.5 border border-white/10 rounded-full text-sm font-semibold text-gray-400 hover:border-white/20 hover:bg-white/5 transition-all">
                <span className="text-red-400 font-black text-base">G</span> Google
              </button>
              <button type="button" className="flex items-center justify-center gap-2 py-2.5 border border-white/10 rounded-full text-sm font-semibold text-gray-400 hover:border-white/20 hover:bg-white/5 transition-all">
                <span className="text-blue-400 font-black text-base">in</span> LinkedIn
              </button>
            </div>
          </form>

          <div className="px-8 py-4 bg-white/[0.02] border-t border-white/5 text-center">
            <p className="text-[13px] text-gray-500">Already have an account? <Link to="/login" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Login <ArrowRight size={12} className="inline" /></Link></p>
          </div>
        </div>
      </div>
    </div>
  )
}
