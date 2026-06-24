import { useState, useRef, useEffect } from 'react'
import { Sun, Moon, Monitor, Check } from 'lucide-react'
import { useTheme } from '../context/ThemeContext'

const options = [
  { value: 'light',  label: 'Light',  icon: Sun },
  { value: 'dark',   label: 'Dark',   icon: Moon },
  { value: 'system', label: 'System', icon: Monitor },
]

export default function ThemeToggle() {
  const { theme, resolvedTheme, setTheme } = useTheme()
  const [open, setOpen] = useState(false)
  const ref = useRef(null)

  useEffect(() => {
    const h = e => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
    document.addEventListener('mousedown', h)
    return () => document.removeEventListener('mousedown', h)
  }, [])

  // Icon reflects what's actually showing (system resolves to sun/moon).
  const CurrentIcon = theme === 'system' ? Monitor : (resolvedTheme === 'dark' ? Moon : Sun)

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        aria-label="Toggle color theme"
        aria-haspopup="menu"
        aria-expanded={open}
        className="p-2 rounded-lg text-gray-400 hover:text-brand-cyan hover:bg-white/5 transition-colors"
      >
        <CurrentIcon size={18} />
      </button>

      {open && (
        <div role="menu"
             className="absolute top-full right-0 mt-2 w-40 bg-brand-card/95 backdrop-blur-xl border border-white/10 rounded-xl shadow-2xl shadow-black/40 py-1.5 z-50 animate-slideDown">
          {options.map(({ value, label, icon: Icon }) => (
            <button
              key={value}
              type="button"
              role="menuitemradio"
              aria-checked={theme === value}
              onClick={() => { setTheme(value); setOpen(false) }}
              className={`flex items-center gap-3 w-full px-3 py-2 text-sm transition-colors ${
                theme === value
                  ? 'text-brand-cyan bg-brand-cyan/10'
                  : 'text-gray-400 hover:text-brand-cyan hover:bg-brand-cyan/10'
              }`}
            >
              <Icon size={15} />
              <span className="flex-1 text-left">{label}</span>
              {theme === value && <Check size={14} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
