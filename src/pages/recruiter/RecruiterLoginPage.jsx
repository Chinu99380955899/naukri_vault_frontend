import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowRight, ArrowLeft, Briefcase, Building2 } from 'lucide-react'
import { useRecruiter } from '../../context/RecruiterContext'

export default function RecruiterLoginPage() {
  const { login, isRecruiterLoggedIn } = useRecruiter()
  const navigate = useNavigate()
  const location = useLocation()
  const dest = location.state?.from || '/recruiter/dashboard'

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  if (isRecruiterLoggedIn) { navigate(dest, { replace: true }); return null }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) { setError('Please enter your work email'); return }
    if (!password.trim()) { setError('Please enter your password'); return }
    setLoading(true)
    try {
      await login(email, password)
      navigate(dest, { replace: true })
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-screen bg-brand-mist bg-mesh flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <Link to="/recruiter" className="flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-brand-cyan transition-colors mb-5">
          <ArrowLeft size={14} /> Back to employer home
        </Link>

        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-8 pt-8 pb-6 relative bg-gradient-to-br from-brand-dark to-brand-card border-b border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-gradient-to-br from-violet-500 to-brand-cyan rounded-xl flex items-center justify-center shadow-lg shadow-violet-500/20">
                <Briefcase size={20} className="text-white" />
              </div>
              <div className="flex flex-col leading-none">
                <span className="text-lg font-black"><span className="text-brand-cyan">Naukri</span><span className="text-white">Vault</span></span>
                <span className="text-[9px] font-semibold tracking-[0.2em] text-violet-400 uppercase mt-0.5">Recruiter</span>
              </div>
            </div>
            <h1 className="text-white font-bold text-xl leading-tight">Welcome back, recruiter!</h1>
            <p className="text-gray-400 text-sm mt-1">Sign in to manage your jobs and candidate pipeline.</p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
            {error && <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[13px] text-red-400 font-medium">{error}</div>}

            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Work Email</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                       placeholder="you@company.com"
                       className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
              </div>
            </div>

            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Password</label>
              <div className="relative">
                <Lock size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type={showPwd ? 'text' : 'password'} value={password} onChange={e => setPassword(e.target.value)}
                       placeholder="Enter password"
                       className="w-full pl-10 pr-10 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
                <button type="button" onClick={() => setShowPwd(v => !v)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-300 transition-colors">
                  {showPwd ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-end text-xs">
              <button type="button" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Forgot password?</button>
            </div>

            <button type="submit" disabled={loading}
                    className="w-full py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-full transition-all shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 hover:scale-[1.01] disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="w-4 h-4 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin" /> Signing in...</> : <><LogIn size={16} /> Login to Dashboard</>}
            </button>

            <div className="p-3 bg-violet-500/5 border border-violet-500/10 rounded-xl flex items-start gap-2">
              <Building2 size={14} className="text-violet-300 shrink-0 mt-0.5" />
              <p className="text-[11.5px] text-gray-400 leading-relaxed">Demo: enter any work email and password to explore the recruiter dashboard.</p>
            </div>
          </form>

          <div className="px-8 py-4 bg-white/[0.02] border-t border-white/5 text-center">
            <p className="text-[13px] text-gray-500">
              New to NaukriVault?{' '}
              <Link to="/recruiter/register" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Create employer account <ArrowRight size={12} className="inline" /></Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
