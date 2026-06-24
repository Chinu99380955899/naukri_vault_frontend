import { Link } from 'react-router-dom'

export default function Footer() {
  const footerLinks = {
    'For Job Seekers': [
      { label: 'Search Jobs', to: '/jobs' },
      { label: 'Browse Companies', to: '/companies' },
      { label: 'Career Advice', to: '/' },
      { label: 'Job Alerts', to: '/profile' },
      { label: 'Salary Calculator', to: '/' },
    ],
    'For Employers': [
      { label: 'Post a Job', to: '/recruiter/post-job' },
      { label: 'Resume Database', to: '/recruiter/candidates' },
      { label: 'Recruiter Dashboard', to: '/recruiter/dashboard' },
      { label: 'Talent Solutions', to: '/recruiter' },
      { label: 'Pricing Plans', to: '/recruiter' },
    ],
    'About NaukriVault': [
      { label: 'About Us', to: '/' },
      { label: 'Careers at NaukriVault', to: '/jobs' },
      { label: 'Press & Media', to: '/' },
      { label: 'Partner with Us', to: '/' },
      { label: 'Trust & Safety', to: '/' },
    ],
    'Support': [
      { label: 'Help Center', to: '/' },
      { label: 'Contact Us', to: '/' },
      { label: 'Terms of Use', to: '/' },
      { label: 'Privacy Policy', to: '/' },
      { label: 'Cookie Policy', to: '/' },
    ],
  }

  return (
    <footer className="bg-brand-navy border-t border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-8 mb-8">
          <div className="col-span-2 md:col-span-4 lg:col-span-1">
            <Link to="/" className="flex items-center gap-1 mb-3">
              <span className="text-lg font-bold text-brand-cyan">Naukri</span>
              <span className="text-lg font-bold text-white">Vault</span>
            </Link>
            <p className="text-sm text-gray-500 leading-relaxed">
              India's No. 1 job portal — connecting talent with opportunity since 1997.
            </p>
          </div>

          {Object.entries(footerLinks).map(([section, links]) => (
            <div key={section}>
              <h4 className="text-gray-300 font-semibold text-xs mb-3 uppercase tracking-wide">{section}</h4>
              <ul className="space-y-2">
                {links.map(link => (
                  <li key={link.label}>
                    <Link to={link.to} className="text-sm text-gray-500 hover:text-brand-cyan transition-colors">{link.label}</Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="border-t border-white/5 pt-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs text-gray-600">&copy; 2026 NaukriVault India Ltd. All rights reserved.</p>
          <div className="flex gap-5">
            {['Privacy', 'Terms', 'Cookies', 'Sitemap'].map(l => (
              <Link key={l} to="/" className="text-xs text-gray-600 hover:text-brand-cyan transition-colors">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  )
}
