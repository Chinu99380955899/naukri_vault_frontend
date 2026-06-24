import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import {
  Briefcase, MapPin, IndianRupee, Tag, Plus, X, CheckCircle2, ArrowRight,
  ArrowLeft, FileText, Layers, Monitor, Home, Wifi, Save, Eye,
} from 'lucide-react'
import {
  createRecruiterJob, updateRecruiterJob, fetchRecruiterJobById,
} from '../../services/api'
import { RECRUITER_DEPARTMENTS, RECRUITER_LOCATIONS, WORK_MODES } from '../../data/recruiterData'

const WORK_MODE_ICONS = { 'Work from office': Monitor, 'Hybrid': Home, 'Remote': Wifi }

const EMPTY = {
  title: '', department: RECRUITER_DEPARTMENTS[0], locations: [], workMode: 'Hybrid',
  expMin: '', expMax: '', salaryMin: '', salaryMax: '', openings: 1,
  tags: [], description: '', status: 'active',
}

function Field({ label, required, children, hint }) {
  return (
    <div>
      <label className="block text-[12px] font-semibold text-gray-500 mb-1.5 uppercase tracking-wide">
        {label}{required && <span className="text-brand-cyan">*</span>}
      </label>
      {children}
      {hint && <p className="text-[11px] text-gray-600 mt-1">{hint}</p>}
    </div>
  )
}

export default function PostJobPage() {
  const navigate = useNavigate()
  const { id } = useParams()
  const isEdit = Boolean(id)

  const [form, setForm] = useState(EMPTY)
  const [tagInput, setTagInput] = useState('')
  const [loading, setLoading] = useState(isEdit)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [done, setDone] = useState(false)

  useEffect(() => {
    if (!isEdit) return
    fetchRecruiterJobById(id)
      .then(job => setForm({
        title: job.title, department: job.department, locations: job.locations || [],
        workMode: job.workMode, expMin: job.expMin, expMax: job.expMax,
        salaryMin: job.salaryMin, salaryMax: job.salaryMax, openings: job.openings,
        tags: job.tags || [], description: job.description, status: job.status,
      }))
      .catch(() => setError('Could not load this job'))
      .finally(() => setLoading(false))
  }, [id, isEdit])

  const update = (key, val) => setForm(prev => ({ ...prev, [key]: val }))

  const toggleLocation = (loc) => setForm(prev => ({
    ...prev,
    locations: prev.locations.includes(loc) ? prev.locations.filter(l => l !== loc) : [...prev.locations, loc],
  }))

  const addTag = () => {
    const t = tagInput.trim().toLowerCase()
    if (t && !form.tags.includes(t)) update('tags', [...form.tags, t])
    setTagInput('')
  }
  const removeTag = (t) => update('tags', form.tags.filter(x => x !== t))

  const validate = () => {
    if (!form.title.trim()) return 'Job title is required'
    if (!form.locations.length) return 'Select at least one location'
    if (form.expMin === '' || form.expMax === '') return 'Experience range is required'
    if (Number(form.expMin) > Number(form.expMax)) return 'Min experience cannot exceed max'
    if (form.salaryMin === '' || form.salaryMax === '') return 'Salary range is required'
    if (Number(form.salaryMin) > Number(form.salaryMax)) return 'Min salary cannot exceed max'
    if (!form.description.trim()) return 'Job description is required'
    return ''
  }

  const submit = async (status) => {
    const v = validate()
    if (v) { setError(v); window.scrollTo({ top: 0, behavior: 'smooth' }); return }
    setError('')
    setSaving(true)
    try {
      const payload = { ...form, status }
      if (isEdit) await updateRecruiterJob(id, payload)
      else await createRecruiterJob(payload)
      setDone(true)
      setTimeout(() => navigate('/recruiter/jobs'), 1100)
    } catch (err) {
      setError(err.message || 'Could not save the job')
    } finally { setSaving(false) }
  }

  if (loading) return <div className="glass-card rounded-2xl h-96 animate-pulse" />

  if (done) {
    return (
      <div className="max-w-lg mx-auto text-center py-16 animate-scale-in">
        <div className="w-16 h-16 bg-emerald-500/10 border border-emerald-500/20 rounded-2xl flex items-center justify-center mx-auto mb-5">
          <CheckCircle2 size={30} className="text-emerald-400" />
        </div>
        <h2 className="text-xl font-black text-white mb-2">{isEdit ? 'Job updated!' : 'Job posted!'}</h2>
        <p className="text-gray-500 text-sm">Redirecting to your jobs…</p>
      </div>
    )
  }

  return (
    <div className="max-w-3xl mx-auto animate-fade-up">
      <Link to="/recruiter/jobs" className="flex items-center gap-1.5 text-[13px] text-gray-500 hover:text-brand-cyan transition-colors mb-4">
        <ArrowLeft size={14} /> Back to jobs
      </Link>

      <div className="mb-6">
        <h2 className="text-xl font-black text-white">{isEdit ? 'Edit Job' : 'Post a New Job'}</h2>
        <p className="text-[13px] text-gray-500 mt-0.5">Fill in the details below to {isEdit ? 'update your listing' : 'reach the right candidates'}.</p>
      </div>

      {error && <div className="mb-5 p-3 bg-red-500/10 border border-red-500/20 rounded-xl text-[13px] text-red-400 font-medium">{error}</div>}

      <div className="space-y-5">
        {/* Basics */}
        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-1"><Briefcase size={16} className="text-brand-cyan" /><h3 className="text-[14px] font-bold text-white">Job Basics</h3></div>

          <Field label="Job Title" required>
            <input value={form.title} onChange={e => update('title', e.target.value)} placeholder="e.g. Senior React Developer"
                   className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
          </Field>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <Field label="Department" required>
              <div className="relative">
                <Layers size={15} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-500 pointer-events-none" />
                <select value={form.department} onChange={e => update('department', e.target.value)}
                        className="w-full pl-10 pr-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors appearance-none">
                  {RECRUITER_DEPARTMENTS.map(d => <option key={d} value={d} className="bg-brand-card">{d}</option>)}
                </select>
              </div>
            </Field>
            <Field label="Number of Openings" required>
              <input type="number" min="1" value={form.openings} onChange={e => update('openings', e.target.value)}
                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors" />
            </Field>
          </div>

          <Field label="Work Mode" required>
            <div className="grid grid-cols-3 gap-2">
              {WORK_MODES.map(mode => {
                const Icon = WORK_MODE_ICONS[mode]
                const active = form.workMode === mode
                return (
                  <button key={mode} type="button" onClick={() => update('workMode', mode)}
                          className={`flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-[12px] font-semibold border transition-all ${active
                            ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30'
                            : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'}`}>
                    <Icon size={14} /> <span className="hidden sm:inline">{mode}</span><span className="sm:hidden">{mode.split(' ')[0]}</span>
                  </button>
                )
              })}
            </div>
          </Field>
        </section>

        {/* Location */}
        <section className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 mb-1"><MapPin size={16} className="text-brand-cyan" /><h3 className="text-[14px] font-bold text-white">Locations</h3></div>
          <p className="text-[12px] text-gray-500">Select all that apply.</p>
          <div className="flex flex-wrap gap-2">
            {RECRUITER_LOCATIONS.map(loc => {
              const active = form.locations.includes(loc)
              return (
                <button key={loc} type="button" onClick={() => toggleLocation(loc)}
                        className={`px-3.5 py-1.5 rounded-full text-[12px] font-semibold border transition-all ${active
                          ? 'bg-brand-cyan/10 text-brand-cyan border-brand-cyan/30'
                          : 'bg-white/5 text-gray-400 border-white/10 hover:border-white/20'}`}>
                  {loc}
                </button>
              )
            })}
          </div>
        </section>

        {/* Experience & salary */}
        <section className="glass-card rounded-2xl p-6 space-y-4">
          <div className="flex items-center gap-2 mb-1"><IndianRupee size={16} className="text-brand-cyan" /><h3 className="text-[14px] font-bold text-white">Experience & Compensation</h3></div>
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            <Field label="Min Exp (yrs)" required>
              <input type="number" min="0" value={form.expMin} onChange={e => update('expMin', e.target.value)} placeholder="3"
                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
            </Field>
            <Field label="Max Exp (yrs)" required>
              <input type="number" min="0" value={form.expMax} onChange={e => update('expMax', e.target.value)} placeholder="8"
                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
            </Field>
            <Field label="Min Salary (LPA)" required>
              <input type="number" min="0" value={form.salaryMin} onChange={e => update('salaryMin', e.target.value)} placeholder="8"
                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
            </Field>
            <Field label="Max Salary (LPA)" required>
              <input type="number" min="0" value={form.salaryMax} onChange={e => update('salaryMax', e.target.value)} placeholder="18"
                     className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
            </Field>
          </div>
        </section>

        {/* Skills */}
        <section className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 mb-1"><Tag size={16} className="text-brand-cyan" /><h3 className="text-[14px] font-bold text-white">Required Skills</h3></div>
          <div className="flex items-center gap-2">
            <input value={tagInput} onChange={e => setTagInput(e.target.value)}
                   onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTag() } }}
                   placeholder="Type a skill and press Enter"
                   className="flex-1 px-4 py-2.5 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600" />
            <button type="button" onClick={addTag} className="px-3 py-2.5 bg-brand-cyan/10 text-brand-cyan rounded-xl border border-brand-cyan/20 hover:bg-brand-cyan/20 transition-colors"><Plus size={16} /></button>
          </div>
          {form.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 pt-1">
              {form.tags.map(tag => (
                <span key={tag} className="group flex items-center gap-1.5 px-3 py-1.5 bg-brand-cyan/10 text-brand-cyan text-[12px] font-semibold rounded-full border border-brand-cyan/20">
                  {tag}
                  <button type="button" onClick={() => removeTag(tag)} className="text-brand-cyan/60 hover:text-red-400 transition-colors"><X size={12} /></button>
                </span>
              ))}
            </div>
          )}
        </section>

        {/* Description */}
        <section className="glass-card rounded-2xl p-6 space-y-3">
          <div className="flex items-center gap-2 mb-1"><FileText size={16} className="text-brand-cyan" /><h3 className="text-[14px] font-bold text-white">Job Description</h3></div>
          <textarea value={form.description} onChange={e => update('description', e.target.value)} rows={8}
                    placeholder="Describe the role, responsibilities, requirements and what makes this opportunity great…"
                    className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-sm text-gray-200 focus:border-brand-cyan/30 outline-none transition-colors placeholder-gray-600 leading-relaxed resize-y" />
        </section>

        {/* Actions */}
        <div className="flex flex-col sm:flex-row items-center gap-3 sticky bottom-4">
          <button onClick={() => submit('active')} disabled={saving}
                  className="w-full sm:w-auto px-8 py-3.5 bg-gradient-to-r from-brand-cyan to-brand-teal text-brand-navy font-bold text-sm rounded-full transition-all shadow-lg shadow-brand-cyan/10 hover:shadow-brand-cyan/30 hover:scale-[1.01] disabled:opacity-60 flex items-center justify-center gap-2">
            {saving ? <><span className="w-4 h-4 border-2 border-brand-navy/30 border-t-brand-navy rounded-full animate-spin" /> Saving…</> : <><Eye size={16} /> {isEdit ? 'Save & Publish' : 'Publish Job'} <ArrowRight size={15} /></>}
          </button>
          <button onClick={() => submit('draft')} disabled={saving}
                  className="w-full sm:w-auto px-6 py-3.5 border border-white/10 text-gray-300 font-semibold text-sm rounded-full hover:border-brand-cyan/30 hover:text-brand-cyan hover:bg-brand-cyan/5 transition-all disabled:opacity-60 flex items-center justify-center gap-2">
            <Save size={16} /> Save as Draft
          </button>
        </div>
      </div>
    </div>
  )
}
