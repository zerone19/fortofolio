import { describeError } from '../lib/db-errors'
import logo from '../../../assets/img/brand-logo.svg'
import { useState } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { AronaSvgFilter, BlueprintCorners, ThemeToggle } from '../components/BlueprintCorners'

const CODE_SNIPPET_LEFT = `// project-arona :: auth-gate.service
import { verifyIdentity, issueSession } from './kernel'

export async function authenticate(payload) {
  const gate = {
    protocol: '2-LAYER_TERMINAL_GATE',
    layer01: 'IDENTITY_HANDSHAKE',
    layer02: 'PERMISSION_TOKEN',
    mode: 'STRICT_SINGLE_OPERATOR',
  }

  const identity = await verifyIdentity(payload.user)
  if (!identity.ok) {
    throw new Error('ACCESS_DENIED :: UNKNOWN_USER')
  }

  const grant = await issueSession({
    uid: identity.uid,
    scope: ['projects:write', 'certificates:write'],
    storage: 'portfolio-assets',
    rls: true,
  })

  return { status: 'AUTHORIZED', gate, grant }
}

// RLS Policy Matrix
// public.projects      -> SELECT (anon), ALL (admin)
// public.certificates  -> SELECT (anon), ALL (admin)
// storage.objects      -> READ (public), WRITE (admin)
`

const CODE_SNIPPET_RIGHT = `/* arona@console :: route-guard.config */
const ROUTES = [
  { path: '/admin/dashboard', code: 'CONSOLE_00' },
  { path: '/admin/projects',  code: 'DATA_SET_03' },
  { path: '/admin/certificates', code: 'DATA_SET_06' },
]

export function checkPermission(session) {
  if (!session) return { allow: false, layer: 1 }
  if (!session.verified) return { allow: false, layer: 2 }
  return {
    allow: true,
    operator: session.user.email,
    issuedAt: new Date().toISOString(),
  }
}

/* Telemetry Heartbeat
 * node: v22.x | web: nginx/alpine
 * ui: kinetic-blueprint | grid: 24x24
 * status: listening on secure auth channel
 */
const HEARTBEAT_MS = 5000
function ping(node) {
  return { node, alive: true, ts: Date.now() }
}
`

export const Login = () => {
  const [step, setStep] = useState(1)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { signIn, user, accessError, loading: checking } = useAuth()
  if (user) return <Navigate to="/dashboard" replace />

  const handleLayerOne = (e) => {
    e.preventDefault()
    const trimmed = email.trim()
    if (!trimmed) {
      setError('Identity required. Enter your operator email.')
      return
    }
    setEmail(trimmed)
    setError('')
    setStep(2)
  }

  const handleLayerTwo = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)

    try {
      await signIn(email.trim(), password)
    } catch (err) {
      setError(describeError(err))
    } finally {
      setLoading(false)
    }
  }

  const handleBack = () => {
    setError('')
    setPassword('')
    setShowPassword(false)
    setStep(1)
  }

  return (
    <div className="login-shell min-h-dvh flex items-center justify-center px-4 py-10">
      <AronaSvgFilter />

      {/* Ambient decorative code backdrop */}
      <div className="code-backdrop" aria-hidden="true">
        <div className="code-backdrop-grid">
          <pre className="code-col">{CODE_SNIPPET_LEFT}{CODE_SNIPPET_LEFT}</pre>
          <pre className="code-col">{CODE_SNIPPET_RIGHT}{CODE_SNIPPET_RIGHT}</pre>
        </div>
        <div className="code-scanlines" />
      </div>

      {/* Top-right theme switcher */}
      <div className="fixed top-4 right-4 z-20" style={{ paddingTop: 'env(safe-area-inset-top)' }}>
        <ThemeToggle />
      </div>

      {/* Terminal Authentication Window */}
      <div className="blueprint-plate terminal-window max-w-lg w-full">
        <BlueprintCorners all />

        {/* Terminal titlebar */}
        <div className="terminal-bar flex items-center justify-between gap-3 px-4 py-2.5">
          <div className="flex items-center gap-2 min-w-0">
            <div className="flex items-center gap-1.5 shrink-0" aria-hidden="true">
              <span className="w-2.5 h-2.5 bg-[var(--cyan)]" />
              <span className="w-2.5 h-2.5 bg-[var(--yellow)]" />
              <span className="w-2.5 h-2.5 bg-[var(--border-strong)]" />
            </div>
            <span className="font-mono text-[11px] font-medium text-[var(--muted)] truncate ml-1">
              arona@console:~/auth/gate
            </span>
          </div>
          <div className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.1em] text-[var(--primary)] shrink-0">
            <span className="status-dot" aria-hidden="true" />
            <span>{step === 1 ? 'LAYER_01' : 'LAYER_02'}</span>
          </div>
        </div>

        {/* 2-layer progress bar */}
        <div className="grid grid-cols-2 border-b border-[var(--border)] font-mono text-[10px] font-bold uppercase tracking-[0.09em]">
          <div
            className={`px-4 py-2 flex items-center gap-2 border-r border-[var(--border)] transition-colors ${
              step === 1
                ? 'bg-[var(--cyan-tint)] text-[var(--primary)] border-b-2 border-b-[var(--cyan)]'
                : 'text-[var(--muted)]'
            }`}
          >
            <span className="tabular-nums">01</span>
            <span>// Identity</span>
            {step === 2 && <span className="ml-auto text-[var(--primary)]" aria-hidden="true">✓</span>}
          </div>
          <div
            className={`px-4 py-2 flex items-center gap-2 transition-colors ${
              step === 2
                ? 'bg-[var(--cyan-tint)] text-[var(--primary)] border-b-2 border-b-[var(--cyan)]'
                : 'text-[var(--outline)]'
            }`}
          >
            <span className="tabular-nums">02</span>
            <span>// Permission</span>
          </div>
        </div>

        {/* Main terminal body */}
        <div className="p-6 sm:p-8 space-y-6">
          {/* Brand & boot readout */}
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-[var(--border)] pb-5">
            <a href="/" aria-label="Project Arona" className="inline-flex items-center w-fit">
              <img className="h-11 w-auto max-w-[178px] object-contain arona-logo" src={logo} alt="Project Arona" />
            </a>
            <div className="font-mono text-[11px] leading-relaxed text-[var(--muted)] sm:text-right">
              <div><span className="text-[var(--primary)]">&gt;</span> AUTH_PROTOCOL: 2-LAYER_GATE</div>
              <div><span className="text-[var(--primary)]">&gt;</span> TARGET: PORTFOLIO_ADMIN</div>
            </div>
          </div>

          {/* Error Alert */}
          {(error || accessError) && (
            <div
              role="alert"
              className="border border-red-500/60 bg-red-500/10 px-4 py-3 text-red-700 dark:text-red-300 font-mono text-xs"
            >
              <span className="font-bold mr-1.5">[ERR]</span>
              {error || accessError}
            </div>
          )}

          {/* Layer 1: Identity (Email) */}
          {step === 1 ? (
            <form key="layer-1" className="layer-enter space-y-5" onSubmit={handleLayerOne}>
              <div>
                <label
                  htmlFor="email"
                  className="flex items-center justify-between text-xs font-mono font-bold text-[var(--primary)] uppercase tracking-[0.1em] mb-2"
                >
                  <span>WHO ARE YOU</span>
                  <span className="text-[10px] text-[var(--outline)] font-medium">LAYER_01</span>
                </label>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3.5 font-mono text-sm font-bold text-[var(--primary)] pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    &gt;_
                  </span>
                  <input
                    id="email"
                    autoComplete="username"
                    name="email"
                    type="email"
                    required
                    autoFocus
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input-tech input-terminal block w-full pl-11 pr-4 py-3"
                    placeholder="_ USER"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={checking}
                className="glow-btn w-full min-h-[48px] flex justify-center items-center gap-2 py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <span>PROCEED TO LAYER 02 →</span>
              </button>
            </form>
          ) : (
            /* Layer 2: Permission (Password) */
            <form key="layer-2" className="layer-enter space-y-5" onSubmit={handleLayerTwo}>
              {/* Identity chip + back */}
              <div className="flex items-center justify-between gap-2 px-3 py-2 bg-[var(--surface)] border border-[var(--border)]">
                <div className="min-w-0 font-mono text-xs">
                  <span className="text-[var(--outline)] uppercase mr-1.5">USER //</span>
                  <span className="text-[var(--ink)] font-bold break-all">{email}</span>
                </div>
                <button
                  type="button"
                  onClick={handleBack}
                  className="shrink-0 min-h-[44px] px-2.5 inline-flex items-center font-mono text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--primary)] hover:underline"
                >
                  ← BACK
                </button>
              </div>

              {/* Hidden username input for password managers */}
              <input
                type="email"
                name="username"
                autoComplete="username"
                value={email}
                readOnly
                tabIndex={-1}
                className="sr-only"
                aria-hidden="true"
              />

              <div>
                <label
                  htmlFor="password"
                  className="flex items-center justify-between text-xs font-mono font-bold text-[var(--primary)] uppercase tracking-[0.1em] mb-2"
                >
                  <span>ENTER YOUR PERMISSION</span>
                  <span className="text-[10px] text-[var(--outline)] font-medium">LAYER_02</span>
                </label>
                <div className="relative flex items-center">
                  <span
                    className="absolute left-3.5 font-mono text-sm font-bold text-[var(--primary)] pointer-events-none select-none"
                    aria-hidden="true"
                  >
                    &gt;_
                  </span>
                  <input
                    id="password"
                    autoComplete="current-password"
                    name="password"
                    type={showPassword ? 'text' : 'password'}
                    required
                    autoFocus
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="input-tech input-terminal block w-full pl-11 pr-12 py-3"
                    placeholder=""
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                    aria-pressed={showPassword}
                    className="absolute right-0 top-0 bottom-0 w-11 inline-flex items-center justify-center text-[var(--outline)] hover:text-[var(--primary)]"
                  >
                    {showPassword ? (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94M9.9 4.24A10.94 10.94 0 0 1 12 4c7 0 11 8 11 8a21.77 21.77 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
                        <line x1="1" y1="1" x2="23" y2="23" />
                      </svg>
                    ) : (
                      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8Z" />
                        <circle cx="12" cy="12" r="3" />
                      </svg>
                    )}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading || checking}
                className="glow-btn w-full min-h-[48px] flex justify-center items-center gap-2 py-3 px-4 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {loading ? (
                  <>
                    <span className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" aria-hidden="true" />
                    <span>VERIFYING...</span>
                  </>
                ) : (
                  <span>GRANT ACCESS →</span>
                )}
              </button>
            </form>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 sm:px-8 py-2.5 border-t border-[var(--border)] bg-[var(--surface-container)] flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.08em]">
          <a href="/" className="text-[var(--primary)] hover:underline inline-flex items-center min-h-[44px]">
            ← Back to portfolio
          </a>
          <span className="text-[var(--outline)] tabular-nums">AUTH // SUPABASE</span>
        </div>
      </div>
    </div>
  )
}
