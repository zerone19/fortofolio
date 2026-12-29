import logo from '../../../assets/img/brand-logo.svg'
import { useState } from 'react'
import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AronaSvgFilter, ThemeToggle } from './BlueprintCorners'

export const Layout = ({ children }) => {
  const { signOut, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleSignOut = async () => {
    try {
      await signOut()
      navigate('/login')
    } catch (error) {
      console.error('Error signing out:', error)
    }
  }

  const navItems = [
    { name: 'Dashboard', code: '00', path: '/dashboard', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
    { name: 'Projects', code: '01', path: '/projects', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
    { name: 'Certificates', code: '02', path: '/certificates', icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z' },
  ]

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <div className="min-h-dvh flex">
      <AronaSvgFilter />

      {/* Sidebar - Desktop */}
      <aside className="hidden md:flex md:w-64 shrink-0 md:flex-col md:sticky md:top-0 md:h-dvh md:overflow-auto bg-[var(--surface-low)] border-r border-[var(--border-strong)] z-50">
        <div className="px-5 py-4 border-b border-[var(--border)]">
          <a href="/" aria-label="Project Arona" className="inline-flex items-center">
            <img className="h-12 w-auto max-w-[190px] object-contain arona-logo" src={logo} alt="Project Arona" />
          </a>
          <div className="flex items-center gap-2 mt-2 font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[var(--primary)]">
            <span className="status-dot" aria-hidden="true" />
            <span>ADMIN // CONSOLE</span>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1" aria-label="Admin navigation">
          {navItems.map((item) => {
            const active = isActive(item.path)
            return (
              <Link
                key={item.path}
                to={item.path}
                aria-current={active ? 'page' : undefined}
                className={`flex items-center gap-3 px-3.5 py-3 min-h-[48px] font-mono text-xs uppercase tracking-[0.09em] transition-colors border-l-[3px] ${
                  active
                    ? 'bg-[var(--cyan-tint)] text-[var(--primary)] border-[var(--cyan)] font-bold'
                    : 'text-[var(--muted)] border-transparent hover:text-[var(--primary)] hover:bg-[var(--cyan-tint)]'
                }`}
              >
                <svg className="w-[18px] h-[18px] shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d={item.icon} />
                </svg>
                <span>{item.name}</span>
                {active ? (
                  <span className="ml-auto w-2 h-2 bg-[var(--yellow)]" aria-hidden="true" />
                ) : (
                  <span className="ml-auto text-[10px] text-[var(--outline)] tabular-nums">{item.code}</span>
                )}
              </Link>
            )
          })}
        </nav>

        <div className="p-4 border-t border-[var(--border)] space-y-3">
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <a
              href="/"
              className="flex-1 min-h-[44px] inline-flex items-center justify-center gap-1.5 border border-[var(--border-strong)] bg-[var(--surface)] text-[var(--muted)] hover:border-[var(--cyan)] hover:text-[var(--primary)] font-mono text-[11px] font-bold uppercase tracking-[0.08em] transition-colors"
            >
              <span>Portfolio</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>

          <div className="px-3.5 py-2.5 bg-[var(--surface)] border border-[var(--border)]">
            <p className="text-[10px] text-[var(--outline)] font-mono font-bold uppercase tracking-[0.1em]">Operator</p>
            <p className="text-xs text-[var(--ink)] font-medium truncate mt-0.5">{user?.email}</p>
          </div>

          <button
            type="button"
            onClick={handleSignOut}
            className="w-full min-h-[44px] flex items-center justify-center gap-2 px-4 py-2 border border-red-500/40 text-red-600 dark:text-red-400 hover:bg-red-500/10 font-mono text-xs font-bold uppercase tracking-[0.1em] transition-colors"
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Mobile Header */}
        <header
          className="md:hidden sticky top-0 z-40 border-b border-[var(--border)] px-4 flex justify-between items-center h-[58px]"
          style={{
            background: 'var(--glass)',
            backdropFilter: 'blur(14px)',
            WebkitBackdropFilter: 'blur(14px)',
            paddingTop: 'env(safe-area-inset-top)',
          }}
        >
          <a href="/" aria-label="Project Arona" className="inline-flex items-center min-h-[44px]">
            <img className="h-[42px] w-auto max-w-[162px] object-contain arona-logo" src={logo} alt="Project Arona" />
          </a>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <button
              type="button"
              aria-label="Navigation"
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="admin-theme-btn"
            >
              <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>
          </div>
        </header>

        {/* Mobile Menu Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden sticky top-[58px] z-30 bg-[var(--surface-low)] border-b-2 border-[var(--cyan)] p-3 space-y-1 shadow-lg">
            {navItems.map((item) => {
              const active = isActive(item.path)
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  aria-current={active ? 'page' : undefined}
                  onClick={() => setMobileMenuOpen(false)}
                  className={`flex items-center justify-between px-4 py-3 min-h-[48px] font-mono text-xs uppercase tracking-[0.09em] border-l-[3px] ${
                    active
                      ? 'bg-[var(--cyan-tint)] text-[var(--primary)] border-[var(--cyan)] font-bold'
                      : 'text-[var(--muted)] border-transparent hover:bg-[var(--cyan-tint)]'
                  }`}
                >
                  <span>{item.name}</span>
                  <span className="text-[10px] text-[var(--outline)] tabular-nums">{item.code}</span>
                </Link>
              )
            })}
            <a
              href="/"
              className="flex items-center justify-between px-4 py-3 min-h-[48px] font-mono text-xs uppercase tracking-[0.09em] text-[var(--primary)] border-t border-[var(--border)] mt-2 pt-3"
            >
              <span>View Portfolio</span>
              <span aria-hidden="true">↗</span>
            </a>
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full min-h-[48px] text-left px-4 py-3 font-mono text-xs font-bold uppercase tracking-[0.09em] text-red-600 dark:text-red-400 hover:bg-red-500/10"
            >
              Logout
            </button>
          </div>
        )}

        {/* Page Content */}
        <main className="flex-1 p-5 md:p-8 max-w-[1280px] w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  )
}
