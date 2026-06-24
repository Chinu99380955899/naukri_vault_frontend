import { Link } from 'react-router-dom'
import {
  Briefcase, ArrowRight, ArrowLeft, Users, Search, BarChart3, Zap,
  CheckCircle2, ShieldCheck, Target, Clock, Sparkles, Building2,
  TrendingUp, UserCheck, FileText,
} from 'lucide-react'
import { RECRUITER_PLANS } from '../../data/recruiterData'
import { useRecruiter } from '../../context/RecruiterContext'

const STATS = [
  { value: '6 Cr+',  label: 'Candidate profiles', icon: Users },
  { value: '5 Lakh+',label: 'Active recruiters',  icon: UserCheck },
  { value: '24 hrs', label: 'Avg. first response', icon: Clock },
  { value: '3x',     label: 'Faster shortlisting', icon: Zap },
]

const FEATURES = [
  { icon: Search,    title: 'Smart Candidate Search', desc: 'Filter 6 Cr+ profiles by skill, location, experience and notice period in seconds.', gradient: 'from-cyan-500 to-blue-500' },
  { icon: BarChart3, title: 'Applicant Pipeline (ATS)', desc: 'Move candidates through New → Shortlist → Interview → Offer with one click.', gradient: 'from-violet-500 to-purple-500' },
  { icon: Target,    title: 'AI Match Scores', desc: 'Every applicant is scored against your job so the best talent rises to the top.', gradient: 'from-amber-500 to-orange-500' },
  { icon: TrendingUp,title: 'Hiring Analytics', desc: 'Track views, applications and conversion across every role from one dashboard.', gradient: 'from-emerald-500 to-teal-500' },
  { icon: ShieldCheck,title: 'Verified Employer Badge', desc: 'Build trust with candidates through a verified company profile and reviews.', gradient: 'from-pink-500 to-rose-500' },
  { icon: FileText,  title: 'Branded Job Posts', desc: 'Publish rich, on-brand job descriptions that reach the right candidates fast.', gradient: 'from-indigo-500 to-blue-500' },
]

const STEPS = [
  { n: '01', title: 'Create your employer account', desc: 'Sign up in under a minute with your work email and company details.' },
  { n: '02', title: 'Post your job', desc: 'Describe the role, set experience and salary, and publish in minutes.' },
  { n: '03', title: 'Review & shortlist', desc: 'Sort applicants by AI match score and move them through your pipeline.' },
  { n: '04', title: 'Hire the best', desc: 'Schedule interviews, send offers and track every hire to close.' },
]

export default function RecruiterLandingPage() {
  const { isRecruiterLoggedIn } = useRecruiter()
  const primaryCta = isRecruiterLoggedIn
    ? { to: '/recruiter/dashboard', label: 'Go to Dashboard' }
    : { to: '/recruiter/register', label: 'Post a Job — Free' }

  return (
    <div className="min-h-screen bg-brand-mist">
      {/* Top bar */}
      <header className="sticky top-0 z-50 bg-brand-navy/80 backdrop-blur-xl border-b border-white/5">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link to="/recruiter" className="flex items-center gap-2.5 select-none group">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-violet-500 to-brand-cyan flex items-center justify-center shadow-lg shadow-violet-500/20">
              <Briefcase size={18} className="text-white" strokeWidth={2.5} />
            </div>
            <div className="flex flex-col leading-none">
              <span className="text-lg font-black tracking-tight"><span className="text-brand-cyan">Naukri</span><span className="text-white">Vault</span></span>
              <span className="text-[9px] font-semibold tracking-[0.2em] text-violet-400 uppercase mt-0.5">For Employers</span>
            </div>
          </Link>
          <div className="flex items-center gap-2 sm:gap-3">
            <Link to="/" className="hidden sm:flex items-center gap-1.5 text-[13px] font-medium text-gray-400 hover:text-brand-cyan transition-colors">
              <ArrowLeft size={14} /> Job Seekers
            </Link>
            {isRecruiterLoggedIn ? (
              <Link to="/recruiter/dashboard" className="px-5 py-2 text-[13px] font-bold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Dashboard</Link>
            ) : (
              <>
                <Link to="/recruiter/login" className="px-5 py-2 text-[13px] font-medium text-gray-300 hover:text-white border border-white/10 rounded-full hover:border-white/25 hover:bg-white/5 transition-all">Login</Link>
                <Link to="/recruiter/register" className="px-5 py-2 text-[13px] font-bold text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all">Register</Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden hero-glow premium-saas-hero">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 lg:py-28 relative z-10">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-300 text-xs font-semibold tracking-wide uppercase mb-6 animate-fade-up">
              <Sparkles size={13} /> Hiring, reimagined
            </span>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-black text-white leading-[1.05] mb-6 animate-fade-up delay-100">
              Find & hire the <span className="text-gradient">best talent</span>,<br className="hidden sm:block" /> faster than ever.
            </h1>
            <p className="text-gray-400 text-base sm:text-lg leading-relaxed mb-8 max-w-2xl animate-fade-up delay-200">
              Post jobs, search 6 crore+ candidate profiles and manage your entire hiring pipeline — all from one beautifully simple recruiter dashboard.
            </p>
            <div className="flex flex-wrap items-center gap-3 animate-fade-up delay-300">
              <Link to={primaryCta.to} className="group px-7 py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-full shadow-lg shadow-brand-cyan/20 hover:shadow-brand-cyan/40 hover:scale-[1.02] transition-all flex items-center gap-2">
                {primaryCta.label} <ArrowRight size={16} className="group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/recruiter/login" className="px-7 py-3.5 border border-white/10 text-gray-300 font-semibold text-sm rounded-full hover:border-brand-cyan/30 hover:text-brand-cyan hover:bg-brand-cyan/5 transition-all">
                Explore dashboard
              </Link>
            </div>
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 mt-8 text-[13px] text-gray-500 animate-fade-up delay-400">
              {['No credit card required', 'Free job post to start', 'Cancel anytime'].map(t => (
                <span key={t} className="flex items-center gap-1.5"><CheckCircle2 size={14} className="text-emerald-400" /> {t}</span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="border-y border-white/5 bg-brand-navy/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5">
            {STATS.map(({ value, label, icon: Icon }) => (
              <div key={label} className="flex items-center gap-3 py-8 px-6 justify-center">
                <div className="w-12 h-12 rounded-xl bg-white/5 border border-violet-500/20 flex items-center justify-center shrink-0">
                  <Icon size={20} className="text-violet-300" />
                </div>
                <div>
                  <p className="text-2xl font-black text-white">{value}</p>
                  <p className="text-xs text-gray-500">{label}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-20 bg-brand-mist bg-mesh">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-12">
            <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-3">Why NaukriVault</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Everything you need to hire</h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">A complete toolkit that takes you from job post to signed offer without the busywork.</p>
          </header>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {FEATURES.map(({ icon: Icon, title, desc, gradient }) => (
              <article key={title} className="glass-card rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 group">
                <div className={`w-12 h-12 bg-gradient-to-br ${gradient} rounded-xl flex items-center justify-center mb-5 group-hover:shadow-lg transition-shadow`}>
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="text-[15px] font-bold text-white mb-2">{title}</h3>
                <p className="text-[13px] text-gray-500 leading-relaxed">{desc}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="py-20 border-y border-white/5 bg-brand-navy/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="mb-12 text-center">
            <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-3">How it works</p>
            <h2 className="text-3xl font-black text-white">Hire in four simple steps</h2>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
            {STEPS.map(({ n, title, desc }) => (
              <div key={n} className="glass-card rounded-2xl p-6 relative overflow-hidden">
                <span className="absolute -top-3 -right-2 text-7xl font-black text-white/[0.03] select-none">{n}</span>
                <div className="w-10 h-10 rounded-xl bg-brand-cyan/10 border border-brand-cyan/20 flex items-center justify-center text-brand-cyan font-black text-sm mb-4">{n}</div>
                <h3 className="text-[14px] font-bold text-white mb-2">{title}</h3>
                <p className="text-[12.5px] text-gray-500 leading-relaxed">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="py-20 bg-brand-mist bg-mesh">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <header className="text-center mb-12">
            <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-3">Pricing</p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Plans that scale with your hiring</h2>
            <p className="text-gray-500 text-base max-w-xl mx-auto">Start free, upgrade when you grow. No hidden fees.</p>
          </header>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {RECRUITER_PLANS.map(plan => (
              <div key={plan.id} className={`relative rounded-2xl p-6 flex flex-col ${plan.highlight
                ? 'bg-gradient-to-b from-brand-cyan/10 to-transparent border-2 border-brand-cyan/30 shadow-xl shadow-brand-cyan/10'
                : 'glass-card'}`}>
                {plan.highlight && (
                  <span className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 text-[10px] font-black uppercase tracking-wide text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal rounded-full">Most Popular</span>
                )}
                <h3 className="text-[15px] font-bold text-white">{plan.name}</h3>
                <p className="text-[12px] text-gray-500 mb-4">{plan.tagline}</p>
                <div className="flex items-end gap-1 mb-5">
                  <span className="text-3xl font-black text-white">{plan.price}</span>
                  <span className="text-[12px] text-gray-500 mb-1">{plan.period}</span>
                </div>
                <ul className="space-y-2.5 mb-6 flex-1">
                  {plan.features.map(f => (
                    <li key={f} className="flex items-start gap-2 text-[12.5px] text-gray-400">
                      <CheckCircle2 size={15} className="text-emerald-400 shrink-0 mt-0.5" /> {f}
                    </li>
                  ))}
                </ul>
                <Link to="/recruiter/register" className={`w-full py-2.5 text-center text-[13px] font-bold rounded-full transition-all ${plan.highlight
                  ? 'text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal hover:shadow-lg hover:shadow-brand-cyan/20'
                  : 'text-gray-300 border border-white/10 hover:border-brand-cyan/30 hover:text-brand-cyan'}`}>
                  {plan.id === 'enterprise' ? 'Contact Sales' : 'Get Started'}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-20 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-brand-cyan/5 via-violet-500/5 to-purple-500/5" />
        <div className="absolute inset-0 bg-mesh" />
        <div className="max-w-3xl mx-auto px-4 text-center relative z-10">
          <Building2 size={36} className="text-brand-cyan mx-auto mb-5" />
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">Ready to meet your next hire?</h2>
          <p className="text-gray-400 text-base mb-8">Join 5 lakh+ recruiters who trust NaukriVault to build their teams.</p>
          <Link to={primaryCta.to} className="inline-flex items-center gap-2 px-8 py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-full shadow-lg shadow-brand-cyan/20 hover:shadow-brand-cyan/40 hover:scale-[1.02] transition-all">
            {primaryCta.label} <ArrowRight size={16} />
          </Link>
        </div>
      </section>

      {/* Mini footer */}
      <footer className="border-t border-white/5 bg-brand-navy py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">&copy; 2026 NaukriVault India Ltd. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link to="/" className="text-xs text-gray-500 hover:text-brand-cyan transition-colors">For Job Seekers</Link>
            <Link to="/recruiter/login" className="text-xs text-gray-500 hover:text-brand-cyan transition-colors">Recruiter Login</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
