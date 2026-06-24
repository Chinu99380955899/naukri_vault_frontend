import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Mail, Lock, Eye, EyeOff, LogIn, ArrowRight, Briefcase } from 'lucide-react'
import { useAuth } from '../context/AuthContext'

export default function LoginPage() {
  const { login, isLoggedIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPwd, setShowPwd] = useState(false)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [remember, setRemember] = useState(false)

  if (isLoggedIn) { navigate('/profile'); return null }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    if (!email.trim()) { setError('Please enter your email'); return }
    if (!password.trim()) { setError('Please enter your password'); return }
    setLoading(true)
    try {
      await login(email, password)
      navigate('/profile')
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally { setLoading(false) }
  }

  return (
    <div className="min-h-[calc(100vh-64px)] bg-brand-mist bg-mesh flex items-center justify-center px-4 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <div className="glass-card rounded-2xl overflow-hidden">
          <div className="px-8 pt-8 pb-6 relative bg-gradient-to-br from-brand-dark to-brand-card border-b border-white/5">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 bg-brand-cyan/10 rounded-xl flex items-center justify-center border border-brand-cyan/20">
                <Briefcase size={20} className="text-brand-cyan" />
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xl font-black text-brand-cyan">Naukri</span>
                <span className="text-xl font-black text-white">Vault</span>
              </div>
            </div>
            <h1 className="text-white font-bold text-xl leading-tight">Welcome back!</h1>
            <p className="text-gray-400 text-sm mt-1">Sign in to access your dashboard and job applications.</p>
          </div>

          <form onSubmit={handleSubmit} className="px-8 py-6 space-y-4">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[13px] text-red-400 font-medium">{error}</div>
            )}

            <div>
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">Email / Mobile</label>
              <div className="relative">
                <Mail size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                <input type="text" value={email} onChange={e => setEmail(e.target.value)}
                       placeholder="Enter your email or mobile"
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

            <div className="flex items-center justify-between text-xs">
              <label className="flex items-center gap-2 text-gray-500 cursor-pointer">
                <input type="checkbox" checked={remember} onChange={e => setRemember(e.target.checked)} className="rounded bg-white/5 border-white/10" />
                Keep me signed in
              </label>
              <button type="button" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Forgot password?</button>
            </div>

            <button type="submit" disabled={loading}
                    className="w-full py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-full transition-all shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/20 hover:scale-[1.01] disabled:opacity-60 flex items-center justify-center gap-2">
              {loading ? <><span className="w-4 h-4 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin" /> Signing in...</> : <><LogIn size={16} /> Login</>}
            </button>

            <div className="flex items-center gap-3">
              <div className="flex-1 h-px bg-white/5" /><span className="text-xs text-gray-600 font-medium">or continue with</span><div className="flex-1 h-px bg-white/5" />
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
            <p className="text-[13px] text-gray-500">
              Don't have an account?{' '}
              <Link to="/register" className="text-brand-cyan font-semibold hover:text-brand-teal transition-colors">Register now <ArrowRight size={12} className="inline" /></Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
