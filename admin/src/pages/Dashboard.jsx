import { LoadError } from '../components/LoadError'
import { BlueprintCorners } from '../components/BlueprintCorners'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { db } from '../lib/supabase'

export const Dashboard = () => {
  const [stats, setStats] = useState({
    projectsCount: 0,
    certificatesCount: 0,
    featuredCount: 0,
  })
  const [loadError, setLoadError] = useState(null)
  const [loading, setLoading] = useState(true)
  const [recentProjects, setRecentProjects] = useState([])

  useEffect(() => {
    loadDashboardData()
  }, [])

  const loadDashboardData = async () => {
    try {
      setLoadError(null)
      setLoading(true)
      const [projects, certificates] = await Promise.all([
        db.projects.getAll(),
        db.certificates.getAll(),
      ])

      const featured = projects.filter((p) => p.featured).length

      setStats({
        projectsCount: projects.length,
        certificatesCount: certificates.length,
        featuredCount: featured,
      })

      setRecentProjects(projects.slice(0, 5))
    } catch (error) {
      setLoadError(error)
      console.error('Error loading dashboard data:', error)
    } finally {
      setLoading(false)
    }
  }

  if (loadError) return <LoadError error={loadError} retry={loadDashboardData} />

  if (loading) {
    return (
      <div className="space-y-8" aria-busy="true" aria-label="Loading dashboard">
        <div className="sec-head">
          <h1>Dashboard</h1>
          <span className="sec-code">CONSOLE_00</span>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
          {[0, 1, 2].map((i) => (
            <div key={i} className="skeleton-card space-y-4">
              <div className="skel-line w-28" />
              <div className="skel-line h-9 w-16" />
              <div className="skel-line w-40" />
            </div>
          ))}
        </div>
        <div className="skeleton-card space-y-3">
          <div className="skel-line w-44 h-5" />
          <div className="skel-line w-full h-12" />
          <div className="skel-line w-full h-12" />
        </div>
      </div>
    )
  }

  const statCards = [
    {
      code: 'STAT_01',
      label: 'Total Projects',
      value: stats.projectsCount,
      note: `${stats.featuredCount} featured on homepage`,
      accent: 'bg-[var(--cyan-tint)] text-[var(--primary)] border border-[var(--cyan-border)]',
      icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10',
    },
    {
      code: 'STAT_02',
      label: 'Certificates',
      value: stats.certificatesCount,
      note: 'Credentials & achievements',
      accent: 'bg-[var(--yellow)] text-[var(--on-yellow)] border border-[var(--yellow)]',
      icon: 'M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z',
    },
    {
      code: 'STAT_03',
      label: 'Featured Projects',
      value: stats.featuredCount,
      note: 'Shown on main showcase',
      accent: 'bg-[var(--cyan)] text-[#06222e] border border-[var(--cyan)]',
      icon: 'M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z',
    },
  ]

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <div className="sec-head">
          <h1>Dashboard</h1>
          <span className="sec-code">CONSOLE_00</span>
        </div>
        <p className="text-[var(--muted)] mt-2 text-sm sm:text-base">Manage your public portfolio.</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {statCards.map((card) => (
          <div key={card.code} className="blueprint-plate is-hoverable p-6">
            <BlueprintCorners />
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-[11px] font-mono font-bold text-[var(--outline)] uppercase tracking-[0.1em]">
                  {card.label}
                </p>
                <p className="text-4xl font-extrabold text-[var(--ink)] font-display mt-2 tabular-nums">
                  {card.value}
                </p>
              </div>
              <div className={`p-3 ${card.accent}`} aria-hidden="true">
                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.9} d={card.icon} />
                </svg>
              </div>
            </div>
            <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center justify-between gap-2">
              <p className="text-xs text-[var(--muted)] font-mono">{card.note}</p>
              <span className="text-[10px] font-mono text-[var(--outline)] tabular-nums">{card.code}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div className="blueprint-plate p-6">
        <BlueprintCorners />
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-5">
          <h2 className="text-base font-bold text-[var(--ink)] font-display uppercase tracking-tight">Quick Actions</h2>
          <span className="sec-code">OPS_01</span>
        </div>
        <div className="flex flex-wrap gap-3">
          <Link to="/projects/new" className="glow-btn inline-flex items-center gap-2 px-5 py-2.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Project
          </Link>
          <Link to="/certificates/new" className="glow-outline-btn inline-flex items-center gap-2 px-5 py-2.5">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.2} d="M12 4v16m8-8H4" />
            </svg>
            Add New Certificate
          </Link>
        </div>
      </div>

      {/* Recent Projects */}
      <div className="blueprint-plate p-6">
        <BlueprintCorners />
        <div className="flex items-center justify-between border-b border-[var(--border)] pb-3 mb-4">
          <h2 className="text-base font-bold text-[var(--ink)] font-display uppercase tracking-tight">Recent Projects</h2>
          <Link
            to="/projects"
            className="text-xs font-bold text-[var(--primary)] hover:underline font-mono uppercase tracking-[0.08em] inline-flex items-center min-h-[44px]"
          >
            View All →
          </Link>
        </div>

        {recentProjects.length === 0 ? (
          <p className="text-[var(--muted)] text-sm font-mono py-6">No projects yet. Add your first project!</p>
        ) : (
          <div className="divide-y divide-[var(--border)]">
            {recentProjects.map((project) => (
              <div key={project.id} className="py-3.5 flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3.5 min-w-0">
                  {project.thumbnail_url && (
                    /\.(mp4|webm|ogg)$/i.test(project.thumbnail_url) ? (
                      <video src={project.thumbnail_url} className="w-12 h-12 object-cover border border-[var(--border-strong)] bg-black shrink-0" />
                    ) : /\.pdf$/i.test(project.thumbnail_url) ? (
                      <a
                        href={project.thumbnail_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="w-12 h-12 bg-[var(--surface-container)] border border-[var(--cyan-border)] flex items-center justify-center text-[var(--primary)] font-mono text-[10px] font-bold shrink-0"
                      >
                        PDF
                      </a>
                    ) : (
                      <img
                        src={project.thumbnail_url}
                        alt={project.title}
                        className="w-12 h-12 object-cover border border-[var(--border-strong)] shrink-0"
                      />
                    )
                  )}
                  <div className="min-w-0">
                    <p className="font-bold text-[var(--ink)] text-sm uppercase tracking-tight truncate">{project.title}</p>
                    <p className="text-xs text-[var(--muted)] font-mono truncate">{project.tech_stack?.join(' · ')}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  {project.featured && (
                    <span className="px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] bg-[var(--cyan)] text-[#06222e] font-mono">
                      Featured
                    </span>
                  )}
                  <span
                    className={`px-2 py-1 text-[10px] font-bold uppercase tracking-[0.08em] font-mono ${
                      project.status === 'ARCHIVED'
                        ? 'bg-[var(--yellow)] text-[var(--on-yellow)]'
                        : 'bg-[var(--surface-container)] text-[var(--muted)] border border-[var(--border-strong)]'
                    }`}
                  >
                    {project.status?.replaceAll('_', ' ')}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
