import { BrowserRouter, Routes, Route, useLocation } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { AuthProvider } from './context/AuthContext'
import { RecruiterProvider } from './context/RecruiterContext'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import HomePage from './pages/HomePage'
import JobSearchPage from './pages/JobSearchPage'
import JobDetailPage from './pages/JobDetailPage'
import ProfilePage from './pages/ProfilePage'
import CompaniesPage from './pages/CompaniesPage'
import CompanyPage from './pages/CompanyPage'
import LoginPage from './pages/LoginPage'
import RegisterPage from './pages/RegisterPage'
import RecruiterLayout from './components/recruiter/RecruiterLayout'
import RecruiterLandingPage from './pages/recruiter/RecruiterLandingPage'
import RecruiterLoginPage from './pages/recruiter/RecruiterLoginPage'
import RecruiterRegisterPage from './pages/recruiter/RecruiterRegisterPage'
import RecruiterDashboard from './pages/recruiter/RecruiterDashboard'
import PostJobPage from './pages/recruiter/PostJobPage'
import ManageJobsPage from './pages/recruiter/ManageJobsPage'
import JobApplicantsPage from './pages/recruiter/JobApplicantsPage'
import CandidatesPage from './pages/recruiter/CandidatesPage'
import RecruiterSettingsPage from './pages/recruiter/RecruiterSettingsPage'
import './index.css'

function ScrollToTop() {
  const { pathname } = useLocation()
  useEffect(() => { window.scrollTo(0, 0) }, [pathname])
  return null
}

function ScrollToTopButton() {
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const onScroll = () => setVisible(window.scrollY > 400)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  const scrollUp = () => window.scrollTo({ top: 0, behavior: 'smooth' })

  return (
    <button
      onClick={scrollUp}
      aria-label="Scroll to top"
      className={`fixed bottom-6 right-6 z-50 w-12 h-12 rounded-full bg-brand-cyan/20 hover:bg-brand-cyan/30 text-brand-cyan border border-brand-cyan/20 shadow-lg shadow-brand-cyan/10 flex items-center justify-center transition-all duration-300 hover:-translate-y-1 backdrop-blur-sm ${visible ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-75 pointer-events-none'}`}
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M18 15l-6-6-6 6" />
      </svg>
    </button>
  )
}

function AppLayout() {
  const location = useLocation()
  const isHome = location.pathname === '/'
  // Recruiter routes bring their own chrome (sidebar/topbar or marketing header).
  const isRecruiter = location.pathname.startsWith('/recruiter')

  return (
    <div className="min-h-screen flex flex-col bg-brand-mist">
      <ScrollToTop />
      <ScrollToTopButton />
      {!isHome && !isRecruiter && <Navbar />}
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/jobs" element={<JobSearchPage />} />
          <Route path="/job/:id" element={<JobDetailPage />} />
          <Route path="/profile" element={<ProfilePage />} />
          <Route path="/companies" element={<CompaniesPage />} />
          <Route path="/company/:id" element={<CompanyPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />

          {/* Recruiter — public */}
          <Route path="/recruiter" element={<RecruiterLandingPage />} />
          <Route path="/recruiter/login" element={<RecruiterLoginPage />} />
          <Route path="/recruiter/register" element={<RecruiterRegisterPage />} />

          {/* Recruiter — authenticated dashboard (shared layout + auth guard) */}
          <Route element={<RecruiterLayout />}>
            <Route path="/recruiter/dashboard" element={<RecruiterDashboard />} />
            <Route path="/recruiter/post-job" element={<PostJobPage />} />
            <Route path="/recruiter/jobs" element={<ManageJobsPage />} />
            <Route path="/recruiter/jobs/:id/edit" element={<PostJobPage />} />
            <Route path="/recruiter/jobs/:id/applicants" element={<JobApplicantsPage />} />
            <Route path="/recruiter/applicants" element={<JobApplicantsPage />} />
            <Route path="/recruiter/candidates" element={<CandidatesPage />} />
            <Route path="/recruiter/settings" element={<RecruiterSettingsPage />} />
          </Route>
        </Routes>
      </div>
      {!isRecruiter && <Footer />}
    </div>
  )
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <RecruiterProvider>
          <AppLayout />
        </RecruiterProvider>
      </AuthProvider>
    </BrowserRouter>
  )
}
