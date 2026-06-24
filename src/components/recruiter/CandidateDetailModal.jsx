import { useEffect } from 'react'
import {
  X, MapPin, Briefcase, GraduationCap, IndianRupee, Clock, Building2,
  Star, Mail, Phone, Sparkles,
} from 'lucide-react'

// Reusable slide-over drawer showing a candidate's full profile.
// `actions` is optional JSX rendered in the sticky footer (stage controls,
// contact buttons, etc.) so the same drawer works in the ATS and in search.
export default function CandidateDetailModal({ candidate, applicant, onClose, actions }) {
  useEffect(() => {
    const onKey = e => { if (e.key === 'Escape') onClose() }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = '' }
  }, [onClose])

  if (!candidate) return null

  const rows = [
    { icon: Building2,     label: 'Current Company', value: candidate.currentCompany },
    { icon: Briefcase,     label: 'Experience',      value: candidate.experience },
    { icon: MapPin,        label: 'Location',        value: candidate.location },
    { icon: GraduationCap, label: 'Education',       value: candidate.education },
    { icon: IndianRupee,   label: 'Expected CTC',    value: `₹${candidate.expectedSalary} LPA` },
    { icon: Clock,         label: 'Notice Period',   value: `${candidate.noticePeriod} days` },
  ]

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/60 backdrop-blur-sm animate-fade-in" onClick={onClose}>
      <div className="w-full max-w-md h-full bg-brand-card border-l border-white/10 shadow-2xl flex flex-col animate-slide-right" onClick={e => e.stopPropagation()}>
        {/* Header */}
        <div className="relative p-6 border-b border-white/5 bg-gradient-to-br from-brand-dark to-brand-card">
          <button onClick={onClose} className="absolute top-4 right-4 w-9 h-9 rounded-lg flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/5 transition-colors"><X size={18} /></button>
          <div className="flex items-start gap-4">
            <div className={`${candidate.color} w-16 h-16 rounded-2xl flex items-center justify-center text-white font-black text-xl shrink-0 shadow-lg`}>{candidate.initials}</div>
            <div className="min-w-0 pr-8">
              <h2 className="text-lg font-black text-white leading-tight">{candidate.name}</h2>
              <p className="text-[13px] text-brand-cyan font-semibold">{candidate.title}</p>
              {applicant && (
                <div className="flex items-center gap-1 mt-2">
                  {[1,2,3,4,5].map(s => <Star key={s} size={13} className={s <= (applicant.rating || 0) ? 'fill-amber-400 text-amber-400' : 'fill-gray-700 text-gray-700'} />)}
                  <span className="text-[11px] text-gray-500 ml-1">{applicant.rating ? `${applicant.rating}.0` : 'Not rated'}</span>
                </div>
              )}
            </div>
          </div>
          {applicant?.matchScore != null && (
            <div className="mt-4 flex items-center gap-2 px-3 py-2 bg-brand-cyan/5 border border-brand-cyan/15 rounded-xl">
              <Sparkles size={14} className="text-brand-cyan" />
              <span className="text-[12px] text-gray-300">AI match score</span>
              <span className="ml-auto text-[14px] font-black text-brand-cyan">{applicant.matchScore}%</span>
            </div>
          )}
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          <section>
            <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-2">Summary</h3>
            <p className="text-[13px] text-gray-400 leading-relaxed">{candidate.summary}</p>
          </section>

          <section>
            <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-3">Details</h3>
            <div className="space-y-3">
              {rows.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex items-start gap-3">
                  <div className="w-8 h-8 bg-white/5 rounded-lg flex items-center justify-center shrink-0 border border-white/5"><Icon size={14} className="text-brand-cyan" /></div>
                  <div><p className="text-[10.5px] text-gray-500 font-medium">{label}</p><p className="text-[12.5px] text-gray-300 font-medium">{value}</p></div>
                </div>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-3">Skills</h3>
            <div className="flex flex-wrap gap-2">
              {candidate.skills.map(s => (
                <span key={s} className="px-3 py-1.5 bg-brand-cyan/10 text-brand-cyan text-[12px] font-semibold rounded-full border border-brand-cyan/20 capitalize">{s}</span>
              ))}
            </div>
          </section>

          <section>
            <h3 className="text-[12px] font-bold text-gray-500 uppercase tracking-wide mb-3">Contact</h3>
            <div className="flex flex-col gap-2">
              <button className="flex items-center gap-2.5 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[12.5px] text-gray-300 hover:border-brand-cyan/30 hover:text-brand-cyan transition-all">
                <Mail size={14} /> {candidate.name.split(' ')[0].toLowerCase()}@email.com
              </button>
              <button className="flex items-center gap-2.5 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-[12.5px] text-gray-300 hover:border-brand-cyan/30 hover:text-brand-cyan transition-all">
                <Phone size={14} /> +91 9XXXX XXXXX
              </button>
            </div>
          </section>
        </div>

        {/* Footer actions */}
        {actions && <div className="p-4 border-t border-white/5 bg-brand-navy/40">{actions}</div>}
      </div>
    </div>
  )
}
