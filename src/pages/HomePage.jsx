import { useState, useRef, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import Navbar from '../components/Navbar'
import {
  Search, MapPin, ChevronDown, Star, Users, Briefcase,
  TrendingUp, Globe, Building2, Code2, Database, BarChart3,
  Bell, ArrowRight, CheckCircle2,
  Shield, Zap, Target, MessageSquare,
  BellRing, ChevronLeft, ChevronRight, BadgeCheck, LineChart,
  Wallet, Rocket, Lightbulb
} from 'lucide-react'

const experienceOptions = [
  'Fresher (0 year)','1 year','2 years','3 years','4 years','5 years',
  '6 years','7 years','8 years','9 years','10 years','11 years',
  '12 years','13 years','14 years','15+ years',
]

const trendingCategories = [
  { icon: Globe,     label:'Remote',       count:'3,782',  gradient:'from-blue-500/20 to-cyan-500/20',   iconColor:'text-cyan-400'    },
  { icon: Building2, label:'MNC',          count:'12,540', gradient:'from-purple-500/20 to-pink-500/20', iconColor:'text-purple-400'  },
  { icon: Code2,     label:'Software & IT',count:'28,904', gradient:'from-emerald-500/20 to-teal-500/20',iconColor:'text-emerald-400' },
  { icon: Database,  label:'Data Science', count:'9,213',  gradient:'from-orange-500/20 to-amber-500/20',iconColor:'text-orange-400'  },
  { icon: BarChart3, label:'Analytics',    count:'6,871',  gradient:'from-pink-500/20 to-rose-500/20',   iconColor:'text-pink-400'    },
  { icon: TrendingUp,label:'Finance',      count:'7,459',  gradient:'from-teal-500/20 to-green-500/20',  iconColor:'text-teal-400'    },
  { icon: Briefcase, label:'Management',   count:'5,302',  gradient:'from-indigo-500/20 to-blue-500/20', iconColor:'text-indigo-400'  },
  { icon: Shield,    label:'Cybersecurity',count:'2,118',  gradient:'from-red-500/20 to-orange-500/20',  iconColor:'text-red-400'     },
]

const topCompanies = [
  { id:'cognizant',    name:'Cognizant',       initials:'CG',color:'bg-gradient-to-br from-cyan-600 to-blue-700',  rating:4.1,reviews:38420,jobs:1823,tags:['IT Services','MNC','Product'],    description:'Global leader in technology and consulting.',               badge:'Actively Hiring',    badgeColor:'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' },
  { id:'accenture',    name:'Accenture',       initials:'AC',color:'bg-gradient-to-br from-purple-600 to-violet-700',rating:4.3,reviews:52180,jobs:2405,tags:['Consulting','MNC','Fortune 500'],  description:'A global professional services company.',                  badge:'Top Employer',       badgeColor:'bg-purple-500/20 text-purple-400 border border-purple-500/20'   },
  { id:'techmahindra', name:'Tech Mahindra',   initials:'TM',color:'bg-gradient-to-br from-red-500 to-pink-600',   rating:3.9,reviews:29840,jobs:984, tags:['IT Services','Telecom','BPO'],    description:'A leading provider of digital transformation services.',   badge:'Actively Hiring',    badgeColor:'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' },
  { id:'infosys',      name:'Infosys',         initials:'IN',color:'bg-gradient-to-br from-blue-500 to-cyan-600', rating:4.0,reviews:61230,jobs:3102,tags:['IT Services','MNC','Global'],      description:'A global leader in next-generation digital services.',     badge:'Great Place to Work', badgeColor:'bg-amber-500/20 text-amber-400 border border-amber-500/20'     },
  { id:'wipro',        name:'Wipro',           initials:'WI',color:'bg-gradient-to-br from-orange-500 to-amber-600',rating:3.8,reviews:44510,jobs:1540,tags:['IT Services','Cloud','AI'],        description:'A leading technology services and consulting company.',    badge:'Actively Hiring',    badgeColor:'bg-emerald-500/20 text-emerald-400 border border-emerald-500/20' },
  { id:'hcl',          name:'HCL Technologies',initials:'HC',color:'bg-gradient-to-br from-teal-500 to-emerald-600',  rating:4.0,reviews:33290,jobs:1278,tags:['IT Services','Engineering','R&D'],description:'A next-generation global technology company.',             badge:'Top Rated',          badgeColor:'bg-blue-500/20 text-blue-400 border border-blue-500/20'       },
]

const topRecruiters = [
  { name:'TCS',       color:'bg-gradient-to-br from-cyan-600 to-blue-700',  jobs:'4,521',initials:'TC' },
  { name:'Google',    color:'bg-gradient-to-br from-emerald-500 to-green-600', jobs:'312',  initials:'Go' },
  { name:'VizLogic',  color:'bg-gradient-to-br from-violet-500 to-purple-600',  jobs:'1,250',initials:'VL' },
  { name:'Amazon',    color:'bg-gradient-to-br from-amber-500 to-orange-600',   jobs:'1,084',initials:'Am' },
  { name:'Microsoft', color:'bg-gradient-to-br from-blue-500 to-indigo-600',  jobs:'487',  initials:'Ms' },
  { name:'Flipkart',  color:'bg-gradient-to-br from-yellow-500 to-amber-600',  jobs:'623',  initials:'Fk' },
  { name:'Deloitte',  color:'bg-gradient-to-br from-green-600 to-emerald-700',   jobs:'891',  initials:'De' },
  { name:'Capgemini', color:'bg-gradient-to-br from-sky-500 to-blue-600',     jobs:'1,342',initials:'Ca' },
  { name:'IBM',       color:'bg-gradient-to-br from-blue-700 to-indigo-800',    jobs:'768',  initials:'IB' },
  { name:'Wipro',     color:'bg-gradient-to-br from-orange-500 to-red-600',  jobs:'1,540',initials:'Wi' },
  { name:'Infosys',   color:'bg-gradient-to-br from-indigo-500 to-blue-600',  jobs:'3,102',initials:'In' },
]

const stats = [
  { label:'Active Jobs',       value:'8',icon:Briefcase, color:'text-cyan-400',    border:'border-cyan-500/20' },
  { label:'Companies',         value:'4',icon:Building2, color:'text-purple-400',  border:'border-purple-500/20' },
  { label:'Job Seekers',       value:'9',icon:Users,     color:'text-emerald-400', border:'border-emerald-500/20' },
  { label:'Daily Applications',value:'3',icon:TrendingUp,color:'text-amber-400',   border:'border-amber-500/20' },
]

const featureCards = [
  { icon:Target,       title:'Track Applications', description:'Real-time updates on all your job applications in one dashboard.', gradient:'from-cyan-500 to-blue-500' },
  { icon:LineChart,    title:'Salary Insights',    description:'Compare industry-standard salaries and negotiate with data.',       gradient:'from-amber-500 to-orange-500' },
  { icon:MessageSquare,title:'Company Reviews',    description:'Read honest employee feedback and find workplaces that fit.',      gradient:'from-purple-500 to-pink-500' },
  { icon:BellRing,     title:'Smart Job Alerts',   description:'Get notified for jobs that match your skills & location.',         gradient:'from-emerald-500 to-teal-500' },
]

const exploreGroups = [
  {
    title: 'Jobs',
    items: [
      { icon: Code2,      label:'IT Jobs',          caption:'Software & Tech',    gradient:'from-cyan-400 to-blue-600',     glow:'shadow-cyan-500/30',    to:'/jobs?q=IT' },
      { icon: TrendingUp, label:'Sales Jobs',       caption:'BD & Revenue',       gradient:'from-emerald-400 to-green-600', glow:'shadow-emerald-500/30', to:'/jobs?q=Sales' },
      { icon: Database,   label:'Data Science Jobs',caption:'ML & Analytics',     gradient:'from-indigo-500 to-blue-700',   glow:'shadow-indigo-500/30',  to:'/jobs?q=Data%20Science' },
      { icon: Users,      label:'HR Jobs',          caption:'People & Talent',    gradient:'from-fuchsia-500 to-purple-700',glow:'shadow-fuchsia-500/30', to:'/jobs?q=HR' },
      { icon: Wallet,     label:'Finance Jobs',     caption:'Banking & Accounts', gradient:'from-amber-400 to-orange-600',  glow:'shadow-amber-500/30',   to:'/jobs?q=Finance' },
    ],
  },
  {
    title: 'Companies',
    items: [
      { icon: Building2,  label:'Top Companies',     caption:'Most loved',        gradient:'from-sky-400 to-indigo-600',    glow:'shadow-sky-500/30',     to:'/companies' },
      { icon: Globe,      label:'MNC Companies',     caption:'Global giants',     gradient:'from-blue-500 to-violet-700',   glow:'shadow-blue-500/30',    to:'/companies' },
      { icon: Rocket,     label:'Startup Companies', caption:'Fast-growing',      gradient:'from-rose-500 to-pink-600',     glow:'shadow-rose-500/30',    to:'/companies' },
      { icon: Star,       label:'Reviews & Ratings', caption:'Real feedback',     gradient:'from-amber-400 to-yellow-500',  glow:'shadow-amber-500/30',   to:'/companies' },
    ],
  },
  {
    title: 'Services',
    items: [
      { icon: BellRing,   label:'Job Alerts',        caption:'Never miss a role', gradient:'from-teal-400 to-cyan-600',     glow:'shadow-teal-500/30',    to:'/' },
      { icon: Lightbulb,  label:'Career Advice',     caption:'Expert guidance',   gradient:'from-orange-400 to-red-600',    glow:'shadow-orange-500/30',  to:'/' },
      { icon: BadgeCheck, label:'Skill Assessment',  caption:'Prove your skills', gradient:'from-violet-500 to-purple-700', glow:'shadow-violet-500/30',  to:'/' },
    ],
  },
]

function StarRating({ rating }) {
  return (
    <div className="flex items-center gap-1">
      {[1,2,3,4,5].map(s => (
        <Star key={s} size={12} className={s <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'fill-gray-600 text-gray-600'} />
      ))}
      <span className="text-xs font-semibold text-gray-400 ml-1">{rating}</span>
    </div>
  )
}

function useInView(ref, threshold = 0.1) {
  const [inView, setInView] = useState(false)
  useEffect(() => {
    if (!ref.current) return
    const obs = new IntersectionObserver(([e]) => { if (e.isIntersecting) setInView(true) }, { threshold })
    obs.observe(ref.current)
    return () => obs.disconnect()
  }, [ref, threshold])
  return inView
}

function ExploreMenu() {
  const ref = useRef(null)
  const inView = useInView(ref)
  let delayIndex = 0

  return (
    <section ref={ref} className="py-16 sm:py-20 border-b border-white/5 bg-brand-mist bg-mesh">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
          <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-3">Quick Access</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Explore NaukriVault</h2>
          <p className="text-gray-500 text-base max-w-xl mx-auto">Everything you need — jobs, companies, and services — one tap away.</p>
        </header>

        <div className="space-y-12">
          {exploreGroups.map(group => (
            <div key={group.title}>
              <h3 className="text-center text-xs font-semibold text-gray-500 uppercase tracking-[0.2em] mb-7">{group.title}</h3>
              <div className="flex flex-wrap justify-center gap-x-6 gap-y-8 sm:gap-x-8">
                {group.items.map(({ icon: Icon, label, caption, gradient, glow, to }) => {
                  const d = delayIndex++ * 60
                  return (
                    <Link key={label} to={to}
                          className={`group flex flex-col items-center text-center w-20 sm:w-24 ${inView ? 'opacity-0 animate-fade-up' : 'opacity-0'}`}
                          style={{ animationDelay: `${d}ms` }}>
                      {/* iOS squircle app icon */}
                      <div className={`relative w-16 h-16 sm:w-[72px] sm:h-[72px] rounded-[22px] overflow-hidden bg-gradient-to-br ${gradient} shadow-lg ${glow} transition-all duration-300 group-hover:-translate-y-1.5 group-hover:shadow-2xl`}>
                        {/* top glass gloss */}
                        <div className="absolute inset-x-0 top-0 h-1/2 bg-gradient-to-b from-white/30 to-transparent" />
                        {/* subtle inner white border highlight */}
                        <div className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-white/25" />
                        {/* glyph */}
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Icon size={30} strokeWidth={1.75} className="text-white drop-shadow-sm" />
                        </div>
                      </div>
                      {/* labels */}
                      <p className="mt-3 text-sm font-semibold text-white leading-tight">{label}</p>
                      <p className="mt-0.5 text-[11px] leading-tight text-gray-500">{caption}</p>
                    </Link>
                  )
                })}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}

function HeroSection() {
  const navigate = useNavigate()
  const [skills, setSkills]         = useState('')
  const [experience, setExperience] = useState('')
  const [location, setLocation]     = useState('')
  const [expOpen, setExpOpen]       = useState(false)
  const dropRef = useRef(null)

  useEffect(() => {
    const h = e => { if (dropRef.current && !dropRef.current.contains(e.target)) setExpOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  const handleSearch = () => {
    const params = new URLSearchParams()
    if (skills.trim()) params.set('q', skills.trim())
    if (location.trim()) params.set('loc', location.trim())
    navigate(`/jobs?${params.toString()}`)
  }

  const trendingTags = ['React Developer','Data Analyst','Product Manager','Java Developer','UI/UX Designer','DevOps']

  return (
    <section className="relative overflow-hidden hero-glow premium-saas-hero min-h-[calc(100vh-4rem)] flex items-center">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 relative z-10 w-full">
        <div className="max-w-3xl mx-auto flex flex-col items-center text-center">
          <div className="opacity-0 animate-fade-up">
            <span className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-brand-cyan/10 border border-brand-cyan/20 text-brand-cyan text-xs font-semibold tracking-wide uppercase mb-6">
              <span className="w-2 h-2 rounded-full bg-brand-cyan animate-pulse" />
              Your Gateway to Premium Career Opportunities
            </span>
          </div>

          <div className="w-full mb-10 opacity-0 animate-fade-up delay-100">
            {/* Centered anchor word */}
            <h1 className="text-center leading-none mb-6">
              <span className="text-gradient text-6xl sm:text-7xl lg:text-8xl font-black tracking-tight">
                Discover
              </span>
            </h1>

            {/* Split columns: job seeker | recruiter */}
            <div className="grid grid-cols-1 md:grid-cols-[1fr_1px_1fr] items-center gap-y-6 md:gap-y-0">
              {/* Left — job seekers */}
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white leading-snug text-center md:text-right md:pr-10">
                your dream job <span className="text-glaze font-semibold">at zero cost</span>
              </p>

              {/* Vertical divider (desktop only) */}
              <div className="hidden md:block self-stretch w-px bg-gradient-to-b from-transparent via-white/25 to-transparent" />

              {/* Right — recruiters */}
              <p className="text-lg sm:text-xl lg:text-2xl font-bold text-white leading-snug text-center md:text-left md:pl-10 border-t border-white/10 pt-6 md:border-t-0 md:pt-0">
                hiring solutions <span className="text-glaze font-semibold">at a less than affordable price</span>
              </p>
            </div>
          </div>

          <div className="w-full opacity-0 animate-fade-up delay-300">
            <div className="bg-brand-card/80 backdrop-blur-xl rounded-2xl p-2 border border-white/10 shadow-2xl shadow-black/30 mb-6 max-w-3xl mx-auto text-left">
              <div className="flex flex-col sm:flex-row items-stretch">
                <div className="flex items-center gap-2 flex-1 px-4 py-3 border-b sm:border-b-0 sm:border-r border-white/5">
                  <Search size={16} className="text-gray-500 shrink-0" />
                  <input type="text" value={skills} onChange={e => setSkills(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && handleSearch()}
                         placeholder="Skills / designations / companies"
                         className="w-full text-sm text-gray-200 placeholder-gray-500 outline-none bg-transparent" />
                </div>

                <div className="relative flex-shrink-0 w-full sm:w-44" ref={dropRef}>
                  <button type="button" onClick={() => setExpOpen(v => !v)}
                          className="flex items-center justify-between gap-2 w-full px-4 py-3 border-b sm:border-b-0 sm:border-r border-white/5 hover:bg-white/5 transition-colors">
                    <span className={`text-sm ${experience ? 'text-gray-200' : 'text-gray-500'}`}>
                      {experience || 'Experience'}
                    </span>
                    <ChevronDown size={14} className={`text-gray-500 shrink-0 transition-transform ${expOpen ? 'rotate-180' : ''}`} />
                  </button>
                  {expOpen && (
                    <div className="absolute top-full left-0 mt-1 w-52 bg-brand-card/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl z-50 max-h-60 overflow-y-auto">
                      {experienceOptions.map(opt => (
                        <button key={opt} type="button"
                                onClick={() => { setExperience(opt); setExpOpen(false) }}
                                className={`block w-full text-left px-4 py-2.5 text-sm hover:bg-brand-cyan/10 transition-colors ${experience === opt ? 'bg-brand-cyan/10 text-brand-cyan font-medium' : 'text-gray-400'}`}>
                          {opt}
                        </button>
                      ))}
                    </div>
                  )}
                </div>

                <div className="flex items-center gap-2 flex-1 px-4 py-3 border-b sm:border-b-0 sm:border-r border-white/5">
                  <MapPin size={16} className="text-gray-500 shrink-0" />
                  <input type="text" value={location} onChange={e => setLocation(e.target.value)}
                         onKeyDown={e => e.key === 'Enter' && handleSearch()}
                         placeholder="Location"
                         className="w-full text-sm text-gray-200 placeholder-gray-500 outline-none bg-transparent" />
                </div>

                <div className="px-2 py-2 flex items-center">
                  <button type="button" onClick={handleSearch}
                          className="w-full sm:w-auto px-8 py-3 bg-gradient-to-r from-brand-cyan to-brand-teal hover:shadow-lg hover:shadow-brand-cyan/20 text-brand-navy font-bold text-sm rounded-xl transition-all duration-300 hover:scale-[1.02]">
                    Search
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 opacity-0 animate-fade-up delay-400">
            <span className="text-gray-500 text-sm">Trending:</span>
            {trendingTags.map(tag => (
              <Link key={tag} to={`/jobs?q=${encodeURIComponent(tag)}`}
                    className="px-3 py-1 bg-white/5 hover:bg-brand-cyan/10 hover:text-brand-cyan text-gray-400 text-xs font-medium rounded-full border border-white/10 hover:border-brand-cyan/20 transition-all duration-200">
                {tag}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </section>
  )
}

function StatsBanner() {
  const ref = useRef(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="border-b border-white/5 bg-brand-navy/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 divide-x divide-white/5">
          {stats.map(({ label, value, icon: Icon, color, border }, i) => (
            <div key={label} className={`flex items-center gap-3 py-8 px-6 justify-center ${inView ? 'opacity-0 animate-fade-up' : 'opacity-0'}`}
                 style={{ animationDelay: `${i * 100}ms` }}>
              <div className={`w-12 h-12 rounded-xl bg-white/5 ${border} border flex items-center justify-center shrink-0`}>
                <Icon size={20} className={color} />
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
  )
}

function CompaniesMarquee() {
  const ref = useRef(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="border-b border-white/5 py-10 overflow-hidden bg-brand-mist">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-6 text-center">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-[0.2em]">Trusted by Assessment-First Teams Worldwide</p>
      </div>
      <div className="max-w-7xl mx-auto px-4">
        <div className="flex flex-wrap justify-center gap-3">
          {topRecruiters.map((co, i) => (
            <Link key={`${co.name}-${i}`} to="/companies"
                  className={`flex items-center gap-2 glass-card rounded-xl px-4 py-2.5 hover:border-brand-cyan/30 shrink-0 transition-all duration-300 hover:-translate-y-0.5 ${inView ? 'opacity-0 animate-scale-in' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 50}ms` }}>
              <div className={`${co.color} w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-xs shrink-0 shadow-lg`}>{co.initials}</div>
              <div><p className="text-sm font-semibold text-gray-200">{co.name}</p><p className="text-xs text-gray-500">{co.jobs} jobs</p></div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeatureGrid() {
  const ref = useRef(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="py-20 bg-brand-mist bg-mesh">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="text-center mb-12">
          <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-3">Services</p>
          <h2 className="text-3xl sm:text-4xl font-black text-white mb-3">Purpose-built for modern job search</h2>
          <p className="text-gray-500 text-base max-w-xl mx-auto">Powerful tools built for modern job seekers across industries and career levels.</p>
        </header>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featureCards.map((card, i) => {
            const Icon = card.icon
            return (
              <article key={card.title}
                       className={`glass-card rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 group ${inView ? 'opacity-0 animate-fade-up' : 'opacity-0'}`}
                       style={{ animationDelay: `${i * 100}ms` }}>
                <div className={`w-12 h-12 bg-gradient-to-br ${card.gradient} rounded-xl flex items-center justify-center mb-5 group-hover:shadow-lg transition-shadow duration-300`}>
                  <Icon size={20} className="text-white" />
                </div>
                <h3 className="text-sm font-bold text-white mb-2">{card.title}</h3>
                <p className="text-sm text-gray-500 leading-relaxed">{card.description}</p>
              </article>
            )
          })}
        </div>
      </div>
    </section>
  )
}

function TrendingCategoriesSection() {
  const ref = useRef(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="py-20 border-y border-white/5 bg-brand-navy/50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <header className="mb-10">
          <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-3">Platform Features</p>
          <h2 className="text-3xl font-black text-white">Trending Job Categories</h2>
        </header>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          {trendingCategories.map(({ icon: Icon, label, count, gradient, iconColor }, i) => (
            <Link to={`/jobs?q=${encodeURIComponent(label)}`} key={label}
                  className={`bg-gradient-to-br ${gradient} rounded-2xl p-6 border border-white/5 hover:border-white/10 hover:-translate-y-1 transition-all duration-300 group ${inView ? 'opacity-0 animate-fade-up' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 80}ms` }}>
              <div className="mb-4"><Icon size={24} className={`${iconColor} group-hover:scale-110 transition-transform duration-300`} /></div>
              <h3 className="font-bold text-white text-sm mb-1">{label}</h3>
              <p className="text-xs text-gray-400">{count} jobs</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function FeaturedCompanies() {
  const ref = useRef(null)
  const inView = useInView(ref)

  return (
    <section ref={ref} className="py-20 bg-brand-mist bg-mesh">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-10">
          <div>
            <p className="text-xs font-semibold text-brand-cyan uppercase tracking-[0.2em] mb-2">Top Companies</p>
            <h2 className="text-3xl font-black text-white">Featured Companies</h2>
          </div>
          <Link to="/companies" className="text-brand-cyan text-sm font-medium hover:text-brand-teal flex items-center gap-1 transition-colors">View all <ArrowRight size={14} /></Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {topCompanies.map((company, i) => (
            <Link to={`/company/${company.id}`} key={company.name}
                  className={`glass-card rounded-2xl p-6 hover:-translate-y-1 transition-all duration-300 group ${inView ? 'opacity-0 animate-fade-up' : 'opacity-0'}`}
                  style={{ animationDelay: `${i * 100}ms` }}>
              <div className="flex items-start gap-3 mb-4">
                <div className={`${company.color} w-12 h-12 rounded-xl flex items-center justify-center text-white font-bold text-sm shrink-0 shadow-lg`}>{company.initials}</div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="font-bold text-white text-sm truncate group-hover:text-brand-cyan transition-colors">{company.name}</h3>
                    <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full shrink-0 ${company.badgeColor}`}>{company.badge}</span>
                  </div>
                  <StarRating rating={company.rating} />
                  <p className="text-xs text-gray-500 mt-0.5">{company.reviews.toLocaleString()} reviews</p>
                </div>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed mb-4 line-clamp-2">{company.description}</p>
              <div className="flex flex-wrap gap-1.5 mb-4">
                {company.tags.map(tag => <span key={tag} className="px-2 py-0.5 bg-white/5 text-gray-400 text-xs rounded border border-white/5">{tag}</span>)}
              </div>
              <div className="flex items-center justify-between pt-4 border-t border-white/5">
                <span className="text-xs text-gray-500"><span className="font-bold text-white">{company.jobs.toLocaleString()}</span> open jobs</span>
                <span className="text-xs font-medium text-brand-cyan group-hover:translate-x-1 transition-transform inline-flex items-center gap-1">View jobs <ArrowRight size={12} /></span>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  )
}

function JobAlerts() {
  const [email, setEmail] = useState('')
  const [submitted, setSubmitted] = useState(false)
  const handleSubmit = () => { if (email.trim()) setSubmitted(true) }

  return (
    <section className="py-20 relative overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-r from-brand-cyan/5 via-brand-blue/5 to-purple-500/5" />
      <div className="absolute inset-0 bg-mesh" />
      <div className="max-w-2xl mx-auto px-4 text-center relative z-10">
        <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">Never Miss a Great Opportunity</h2>
        <p className="text-gray-400 text-base mb-8">Get personalized job alerts delivered to your inbox.</p>
        {submitted ? (
          <div className="flex items-center justify-center gap-2 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded-xl px-6 py-4 max-w-md mx-auto animate-scale-in">
            <CheckCircle2 size={18} />
            <p className="font-medium text-sm">You're subscribed!</p>
          </div>
        ) : (
          <div className="flex flex-col sm:flex-row items-center gap-3 max-w-lg mx-auto">
            <input type="email" value={email} onChange={e => setEmail(e.target.value)} onKeyDown={e => e.key === 'Enter' && handleSubmit()}
                   placeholder="Enter your email address"
                   className="flex-1 w-full px-5 py-3.5 bg-white/5 border border-white/10 rounded-xl text-sm text-white placeholder-gray-500 outline-none focus:border-brand-cyan/30 transition-colors backdrop-blur-sm" />
            <button onClick={handleSubmit} className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-xl hover:shadow-lg hover:shadow-brand-cyan/20 transition-all duration-300">Subscribe</button>
          </div>
        )}
      </div>
    </section>
  )
}

export default function HomePage() {
  return (
    <div className="min-h-screen bg-brand-mist">
      <Navbar />
      <HeroSection />
      <ExploreMenu />
      <StatsBanner />
      <FeatureGrid />
      <TrendingCategoriesSection />
      <FeaturedCompanies />
      <JobAlerts />
      <CompaniesMarquee />
    </div>
  )
}
