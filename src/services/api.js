import { JOBS_DATA, COMPANIES_DATA, USER_APPLICATIONS, DEFAULT_USER } from '../data/mockData'
import {
  RECRUITER_USER, RECRUITER_JOBS, CANDIDATES_DATA, RECRUITER_APPLICANTS,
} from '../data/recruiterData'

const delay = (ms = 300) => new Promise(r => setTimeout(r, ms + Math.random() * 200))

const stored = (key, fallback) => {
  try {
    const v = localStorage.getItem(key)
    return v ? JSON.parse(v) : fallback
  } catch { return fallback }
}
const persist = (key, value) => { localStorage.setItem(key, JSON.stringify(value)) }

export async function fetchJobs(filters = {}) {
  await delay(400)
  let jobs = [...JOBS_DATA]

  if (filters.query) {
    const q = filters.query.toLowerCase()
    jobs = jobs.filter(j =>
      j.title.toLowerCase().includes(q) ||
      j.company.toLowerCase().includes(q) ||
      j.tags.some(t => t.toLowerCase().includes(q)) ||
      j.description.toLowerCase().includes(q)
    )
  }
  if (filters.workModes?.length) {
    jobs = jobs.filter(j => filters.workModes.includes(j.workMode))
  }
  if (filters.salaryRanges?.length) {
    jobs = jobs.filter(j =>
      filters.salaryRanges.some(r => j.salaryMin < r.max && j.salaryMax > r.min)
    )
  }
  if (filters.locations?.length) {
    jobs = jobs.filter(j =>
      j.locations.some(l => filters.locations.includes(l))
    )
  }
  if (filters.departments?.length) {
    jobs = jobs.filter(j => filters.departments.includes(j.department))
  }
  if (filters.expMin != null || filters.expMax != null) {
    const lo = filters.expMin ?? 0
    const hi = filters.expMax ?? 30
    jobs = jobs.filter(j => j.expMin <= hi && j.expMax >= lo)
  }

  if (filters.sortBy === 'Date posted') {
    jobs.sort((a, b) => a.postedDays - b.postedDays)
  } else if (filters.sortBy === 'Salary: High to Low') {
    jobs.sort((a, b) => b.salaryMax - a.salaryMax)
  } else if (filters.sortBy === 'Salary: Low to High') {
    jobs.sort((a, b) => a.salaryMin - b.salaryMin)
  }

  return { jobs, total: jobs.length }
}

export async function fetchJobById(id) {
  await delay(250)
  const job = JOBS_DATA.find(j => j.id === Number(id))
  if (!job) throw new Error('Job not found')
  const similar = JOBS_DATA.filter(j => j.id !== job.id && j.tags.some(t => job.tags.includes(t))).slice(0, 4)
  return { job, similarJobs: similar }
}

export async function fetchCompanies() {
  await delay(350)
  return COMPANIES_DATA
}

export async function fetchCompanyById(id) {
  await delay(250)
  const company = COMPANIES_DATA.find(c => c.id === id)
  if (!company) throw new Error('Company not found')
  const jobs = JOBS_DATA.filter(j => j.companyId === id)
  return { company, jobs }
}

export async function fetchUserProfile() {
  await delay(200)
  return stored('naukri_user', DEFAULT_USER)
}

export async function updateUserProfile(updates) {
  await delay(300)
  const current = stored('naukri_user', DEFAULT_USER)
  const updated = { ...current, ...updates }
  persist('naukri_user', updated)
  return updated
}

export async function fetchApplications() {
  await delay(300)
  const apps = stored('naukri_applications', USER_APPLICATIONS)
  return apps.map(app => {
    const job = JOBS_DATA.find(j => j.id === app.jobId)
    return { ...app, job }
  })
}

export async function applyToJob(jobId) {
  await delay(400)
  const apps = stored('naukri_applications', USER_APPLICATIONS)
  if (apps.find(a => a.jobId === jobId)) {
    throw new Error('Already applied to this job')
  }
  const newApp = {
    id: `app-${Date.now()}`,
    jobId,
    status: 'applied',
    appliedDate: new Date().toISOString().split('T')[0],
    lastUpdate: new Date().toISOString().split('T')[0],
  }
  const updated = [newApp, ...apps]
  persist('naukri_applications', updated)
  return newApp
}

export async function toggleSaveJob(jobId) {
  await delay(150)
  const user = stored('naukri_user', DEFAULT_USER)
  const saved = user.savedJobs || []
  const idx = saved.indexOf(jobId)
  if (idx > -1) saved.splice(idx, 1)
  else saved.push(jobId)
  user.savedJobs = saved
  persist('naukri_user', user)
  return saved
}

export async function loginUser(email, password) {
  await delay(500)
  if (!email || !password) throw new Error('Email and password are required')
  const user = { ...DEFAULT_USER, email }
  persist('naukri_user', user)
  persist('naukri_auth', { isLoggedIn: true, email })
  return user
}

export async function registerUser(data) {
  await delay(600)
  if (!data.email || !data.firstName) throw new Error('Required fields missing')
  const user = {
    ...DEFAULT_USER,
    name: `${data.firstName} ${data.lastName || ''}`.trim(),
    email: data.email,
    phone: data.phone || '',
  }
  persist('naukri_user', user)
  persist('naukri_auth', { isLoggedIn: true, email: data.email })
  return user
}

export async function logoutUser() {
  await delay(200)
  localStorage.removeItem('naukri_auth')
  return true
}

export function getAuthState() {
  return stored('naukri_auth', { isLoggedIn: false, email: null })
}

/* ============================================================
   RECRUITER / EMPLOYER SIDE
   Separate auth + data stores, seeded from recruiterData.js and
   persisted to localStorage so posts/pipeline changes survive reloads.
   ============================================================ */

const RKEYS = {
  auth: 'naukri_recruiter_auth',
  user: 'naukri_recruiter_user',
  jobs: 'naukri_recruiter_jobs',
  applicants: 'naukri_recruiter_applicants',
}

export function getRecruiterAuthState() {
  return stored(RKEYS.auth, { isLoggedIn: false, email: null })
}

export async function fetchRecruiterProfile() {
  await delay(200)
  return stored(RKEYS.user, RECRUITER_USER)
}

export async function updateRecruiterProfile(updates) {
  await delay(300)
  const current = stored(RKEYS.user, RECRUITER_USER)
  const updated = { ...current, ...updates }
  persist(RKEYS.user, updated)
  return updated
}

export async function loginRecruiter(email, password) {
  await delay(500)
  if (!email || !password) throw new Error('Email and password are required')
  const user = { ...stored(RKEYS.user, RECRUITER_USER), email }
  persist(RKEYS.user, user)
  persist(RKEYS.auth, { isLoggedIn: true, email })
  return user
}

export async function registerRecruiter(data) {
  await delay(600)
  if (!data.email || !data.name || !data.company) {
    throw new Error('Name, work email and company are required')
  }
  const initials = data.company.trim().slice(0, 2).toUpperCase()
  const user = {
    ...RECRUITER_USER,
    name: data.name,
    email: data.email,
    phone: data.phone || '',
    company: data.company,
    companyId: data.company.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    initials,
    role: data.role || 'Recruiter',
    plan: 'Starter',
    credits: 50,
    verified: false,
  }
  persist(RKEYS.user, user)
  persist(RKEYS.auth, { isLoggedIn: true, email: data.email })
  return user
}

export async function logoutRecruiter() {
  await delay(200)
  localStorage.removeItem(RKEYS.auth)
  return true
}

export async function fetchRecruiterJobs() {
  await delay(350)
  return stored(RKEYS.jobs, RECRUITER_JOBS)
}

export async function fetchRecruiterJobById(id) {
  await delay(200)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS)
  const job = jobs.find(j => j.id === id)
  if (!job) throw new Error('Job not found')
  return job
}

export async function createRecruiterJob(input) {
  await delay(500)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS)
  const locations = input.locations || []
  const job = {
    id: `rjob-${Date.now()}`,
    title: input.title,
    department: input.department,
    locations,
    location: locations.join(', ') || input.location || '',
    workMode: input.workMode,
    expMin: Number(input.expMin) || 0,
    expMax: Number(input.expMax) || 0,
    experience: `${Number(input.expMin) || 0}-${Number(input.expMax) || 0} Yrs`,
    salaryMin: Number(input.salaryMin) || 0,
    salaryMax: Number(input.salaryMax) || 0,
    salaryDisplay: `₹${Number(input.salaryMin) || 0}-${Number(input.salaryMax) || 0} LPA`,
    openings: Number(input.openings) || 1,
    tags: input.tags || [],
    description: input.description || '',
    status: input.status || 'active',
    postedDate: new Date().toISOString().split('T')[0],
    views: 0,
  }
  persist(RKEYS.jobs, [job, ...jobs])
  return job
}

export async function updateRecruiterJob(id, input) {
  await delay(400)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS)
  const idx = jobs.findIndex(j => j.id === id)
  if (idx === -1) throw new Error('Job not found')
  const locations = input.locations || jobs[idx].locations || []
  const updated = {
    ...jobs[idx],
    ...input,
    locations,
    location: locations.join(', ') || jobs[idx].location,
    experience: input.expMin != null ? `${Number(input.expMin)}-${Number(input.expMax)} Yrs` : jobs[idx].experience,
    salaryDisplay: input.salaryMin != null ? `₹${Number(input.salaryMin)}-${Number(input.salaryMax)} LPA` : jobs[idx].salaryDisplay,
    expMin: input.expMin != null ? Number(input.expMin) : jobs[idx].expMin,
    expMax: input.expMax != null ? Number(input.expMax) : jobs[idx].expMax,
    salaryMin: input.salaryMin != null ? Number(input.salaryMin) : jobs[idx].salaryMin,
    salaryMax: input.salaryMax != null ? Number(input.salaryMax) : jobs[idx].salaryMax,
    openings: input.openings != null ? Number(input.openings) : jobs[idx].openings,
  }
  jobs[idx] = updated
  persist(RKEYS.jobs, jobs)
  return updated
}

export async function setRecruiterJobStatus(id, status) {
  await delay(250)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS)
  const idx = jobs.findIndex(j => j.id === id)
  if (idx === -1) throw new Error('Job not found')
  jobs[idx] = { ...jobs[idx], status }
  persist(RKEYS.jobs, jobs)
  return jobs[idx]
}

export async function deleteRecruiterJob(id) {
  await delay(300)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS).filter(j => j.id !== id)
  persist(RKEYS.jobs, jobs)
  // also drop applicants attached to that job
  const apps = stored(RKEYS.applicants, RECRUITER_APPLICANTS).filter(a => a.jobId !== id)
  persist(RKEYS.applicants, apps)
  return true
}

// Hydrates applicant records with their candidate + job objects.
function hydrateApplicants(apps, jobs) {
  return apps.map(a => ({
    ...a,
    candidate: CANDIDATES_DATA.find(c => c.id === a.candidateId),
    job: jobs.find(j => j.id === a.jobId),
  })).filter(a => a.candidate)
}

export async function fetchApplicants(jobId = null) {
  await delay(350)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS)
  let apps = stored(RKEYS.applicants, RECRUITER_APPLICANTS)
  if (jobId) apps = apps.filter(a => a.jobId === jobId)
  return hydrateApplicants(apps, jobs)
}

export async function updateApplicantStage(applicantId, stage) {
  await delay(250)
  const apps = stored(RKEYS.applicants, RECRUITER_APPLICANTS)
  const idx = apps.findIndex(a => a.id === applicantId)
  if (idx === -1) throw new Error('Applicant not found')
  apps[idx] = { ...apps[idx], stage }
  persist(RKEYS.applicants, apps)
  return apps[idx]
}

export async function fetchCandidates(filters = {}) {
  await delay(400)
  let list = [...CANDIDATES_DATA]
  if (filters.query) {
    const q = filters.query.toLowerCase()
    list = list.filter(c =>
      c.name.toLowerCase().includes(q) ||
      c.title.toLowerCase().includes(q) ||
      c.skills.some(s => s.toLowerCase().includes(q)) ||
      c.currentCompany.toLowerCase().includes(q)
    )
  }
  if (filters.location) {
    list = list.filter(c => c.location === filters.location)
  }
  if (filters.expMin != null || filters.expMax != null) {
    const lo = filters.expMin ?? 0
    const hi = filters.expMax ?? 50
    list = list.filter(c => c.expYears >= lo && c.expYears <= hi)
  }
  if (filters.skill) {
    const s = filters.skill.toLowerCase()
    list = list.filter(c => c.skills.some(k => k.toLowerCase() === s))
  }
  return list
}

// Aggregate numbers for the recruiter dashboard.
export async function fetchRecruiterStats() {
  await delay(300)
  const jobs = stored(RKEYS.jobs, RECRUITER_JOBS)
  const apps = stored(RKEYS.applicants, RECRUITER_APPLICANTS)
  const activeJobs = jobs.filter(j => j.status === 'active').length
  const totalViews = jobs.reduce((sum, j) => sum + (j.views || 0), 0)
  const byStage = apps.reduce((acc, a) => { acc[a.stage] = (acc[a.stage] || 0) + 1; return acc }, {})
  return {
    activeJobs,
    totalJobs: jobs.length,
    totalApplicants: apps.length,
    newApplicants: byStage.new || 0,
    shortlisted: byStage.shortlisted || 0,
    interviews: byStage.interview || 0,
    offers: byStage.offer || 0,
    hires: byStage.hired || 0,
    rejected: byStage.rejected || 0,
    totalViews,
    byStage,
  }
}
