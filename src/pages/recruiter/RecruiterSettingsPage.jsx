import { useState, useEffect } from 'react'
import {
  Building2, Globe, MapPin, User, Mail, Phone, Briefcase, CheckCircle2,
  Sparkles, BadgeCheck, CreditCard, Bell, ShieldAlert,
} from 'lucide-react'
import { fetchRecruiterProfile, updateRecruiterProfile } from '../../services/api'
import { RECRUITER_PLANS } from '../../data/recruiterData'
import { useRecruiter } from '../../context/RecruiterContext'

const TABS = [
  { id: 'company', label: 'Company Profile', icon: Building2 },
  { id: 'billing', label: 'Plan & Billing',  icon: CreditCard },
  { id: 'notifications', label: 'Notifications', icon: Bell },
]

export default function RecruiterSettingsPage() {
  const { refreshRecruiter } = useRecruiter()
  const [tab, setTab] = useState('company')
  const [profile, setProfile] = useState(null)
  const [form, setForm] = useState({})
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    fetchRecruiterProfile().then(p => {
      setProfile(p)
      setForm({
        name: p.name, email: p.email, phone: p.phone, role: p.role,
        company: p.company, website: p.website, industry: p.industry,
        location: p.location, about: p.about,
      })
    }).finally(() => setLoading(false))
  }, [])

  const update = (k, v) => { setForm(prev => ({ ...prev, [k]: v })); setSaved(false) }

  const save = async () => {
    setSaving(true)
    try {
      const p = await updateRecruiterProfile(form)
      setProfile(p)
      await refreshRecruiter()
      setSaved(true)
      setTimeout(() => setSaved(false), 2500)
    } finally { setSaving(false) }
  }

  if (loading) return <div className="glass-card rounded-2xl h-96 animate-pulse" />

  const companyFields = [
    { key: 'name',     label: 'Your Name',     icon: User,      type: 'text' },
    { key: 'role',     label: 'Your Role',     icon: Briefcase, type: 'text' },
    { key: 'email',    label: 'Work Email',    icon: Mail,      type: 'email' },
    { key: 'phone',    label: 'Phone Number',  icon: Phone,     type: 'tel' },
    { key: 'company',  label: 'Company Name',  icon: Building2,  type: 'text' },
    { key: 'website',  label: 'Website',       icon: Globe,     type: 'text' },
    { key: 'industry', label: 'Industry',      icon: Briefcase, type: 'text' },
    { key: 'location', label: 'Headquarters',  icon: MapPin,    type: 'text' },
  ]

  return (
    <div className="max-w-3xl mx-auto space-y-5 animate-fade-up">
      <div>
        <h2 className="text-xl font-black text-white">Settings</h2>
        <p className="text-[13px] text-gray-500 mt-0.5">Manage your company profile, plan and preferences.</p>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 border-b border-white/5 overflow-x-auto no-scrollbar">
        {TABS.map(t => {
          const Icon = t.icon
          return (
            <button key={t.id} onClick={() => setTab(t.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-[13px] font-semibold border-b-2 transition-all whitespace-nowrap ${tab === t.id
                      ? 'text-brand-cyan border-brand-cyan'
                      : 'text-gray-500 border-transparent hover:text-gray-300'}`}>
              <Icon size={15} /> {t.label}
            </button>
          )
        })}
      </div>

      {tab === 'company' && (
        <div className="space-y-5">
          {/* Company header card */}
          <section className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-4">
              <div className={`${profile.color} w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-xl shrink-0 shadow-lg`}>{profile.initials}</div>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="text-[16px] font-bold text-white truncate">{form.company}</h3>
                  {profile.verified && <span className="flex items-center gap-1 text-[10px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full"><BadgeCheck size={11} /> Verified</span>}
                </div>
                <p className="text-[12.5px] text-gray-500">{form.industry} · {form.location}</p>
              </div>
            </div>
          </section>

          <section className="glass-card rounded-2xl p-6">
            <h3 className="text-[15px] font-bold text-white mb-4">Profile Details</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {companyFields.map(f => {
                const Icon = f.icon
                return (
                  <div key={f.key}>
                    <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">{f.label}</label>
                    <div className="relative">
                      <Icon size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500" />
                      <input type={f.type} value={form[f.key] || ''} onChange={e => update(f.key, e.target.value)}
                             className="w-full pl-10 pr-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[13px] text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors" />
                    </div>
                  </div>
                )
              })}
            </div>
            <div className="mt-4">
              <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">About Company</label>
              <textarea rows={4} value={form.about || ''} onChange={e => update('about', e.target.value)}
                        className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-[13px] text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors leading-relaxed resize-y" />
            </div>
            <div className="flex items-center gap-3 mt-5">
              <button onClick={save} disabled={saving}
                      className="px-6 py-2.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-[13px] rounded-full hover:shadow-lg hover:shadow-brand-cyan/20 transition-all disabled:opacity-60 flex items-center gap-2">
                {saving ? <><span className="w-4 h-4 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin" /> Saving…</> : 'Save Changes'}
              </button>
              {saved && <span className="flex items-center gap-1.5 text-[12.5px] font-semibold text-emerald-400 animate-fade-in"><CheckCircle2 size={15} /> Saved!</span>}
            </div>
          </section>
        </div>
      )}

      {tab === 'billing' && (
        <div className="space-y-5">
          <section className="rounded-2xl p-6 bg-gradient-to-br from-brand-cyan/10 to-transparent border-2 border-brand-cyan/20">
            <div className="flex items-center justify-between gap-3 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-brand-cyan/15 border border-brand-cyan/20 flex items-center justify-center"><Sparkles size={22} className="text-brand-cyan" /></div>
                <div>
                  <p className="text-[16px] font-black text-white">{profile.plan} Plan</p>
                  <p className="text-[12.5px] text-gray-400">{profile.credits} resume credits remaining</p>
                </div>
              </div>
              <span className="text-[11px] font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/20 px-3 py-1 rounded-full">Active</span>
            </div>
          </section>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {RECRUITER_PLANS.map(plan => {
              const current = plan.name === profile.plan
              return (
                <div key={plan.id} className={`rounded-2xl p-5 flex flex-col ${plan.highlight && !current ? 'border-2 border-brand-cyan/30 bg-gradient-to-b from-brand-cyan/5 to-transparent' : 'glass-card'}`}>
                  <h3 className="text-[14px] font-bold text-white">{plan.name}</h3>
                  <div className="flex items-end gap-1 my-2">
                    <span className="text-2xl font-black text-white">{plan.price}</span>
                    <span className="text-[11px] text-gray-500 mb-1">{plan.period}</span>
                  </div>
                  <ul className="space-y-2 mb-5 flex-1">
                    {plan.features.slice(0, 3).map(f => (
                      <li key={f} className="flex items-start gap-1.5 text-[11.5px] text-gray-400"><CheckCircle2 size={13} className="text-emerald-400 shrink-0 mt-0.5" /> {f}</li>
                    ))}
                  </ul>
                  <button disabled={current}
                          className={`w-full py-2 text-[12px] font-bold rounded-full transition-all ${current
                            ? 'bg-white/5 text-gray-500 border border-white/10 cursor-default'
                            : 'text-brand-navy bg-gradient-to-r from-brand-cyan to-brand-teal hover:shadow-lg hover:shadow-brand-cyan/20'}`}>
                    {current ? 'Current Plan' : plan.id === 'enterprise' ? 'Contact Sales' : 'Upgrade'}
                  </button>
                </div>
              )
            })}
          </div>
        </div>
      )}

      {tab === 'notifications' && (
        <section className="glass-card rounded-2xl p-6">
          <h3 className="text-[15px] font-bold text-white mb-4">Notification Preferences</h3>
          <div className="space-y-3">
            {[
              'New applicant alerts',
              'Daily applicant digest',
              'Interview reminders',
              'Job post expiry warnings',
              'Product updates & tips',
            ].map((pref, i) => (
              <label key={pref} className="flex items-center justify-between cursor-pointer group py-1">
                <span className="text-[13px] text-gray-400">{pref}</span>
                <Toggle defaultOn={i < 3} />
              </label>
            ))}
          </div>
        </section>
      )}

      {/* Danger zone (always visible) */}
      <section className="glass-card rounded-2xl p-6 border-red-500/10">
        <div className="flex items-center gap-2 mb-2"><ShieldAlert size={16} className="text-red-400" /><h3 className="text-[15px] font-bold text-red-400">Danger Zone</h3></div>
        <p className="text-[13px] text-gray-500 mb-4">Deleting your employer account removes all jobs and applicant data permanently.</p>
        <button className="px-6 py-2.5 text-red-400 border border-red-500/20 font-bold text-[13px] rounded-full hover:bg-red-500/10 transition-colors">Delete Employer Account</button>
      </section>
    </div>
  )
}

function Toggle({ defaultOn }) {
  const [on, setOn] = useState(defaultOn)
  return (
    <button type="button" onClick={() => setOn(v => !v)}
            className={`relative w-10 h-5 rounded-full transition-colors ${on ? 'bg-brand-cyan' : 'bg-white/10'}`}>
      <span className={`absolute top-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${on ? 'right-0.5' : 'left-0.5'}`} />
    </button>
  )
}
