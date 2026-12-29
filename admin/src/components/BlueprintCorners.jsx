import { useEffect, useState } from 'react'

export const BlueprintCorners = ({ all = false }) => (
  <>
    <div className="corner-tl" aria-hidden="true" />
    {all && <div className="corner-tr" aria-hidden="true" />}
    {all && <div className="corner-bl" aria-hidden="true" />}
    <div className="corner-br" aria-hidden="true" />
  </>
)

export const AronaSvgFilter = () => (
  <svg
    aria-hidden="true"
    style={{ position: 'absolute', width: 0, height: 0, overflow: 'hidden' }}
    xmlns="http://www.w3.org/2000/svg"
  >
    <filter id="arona-on-dark" colorInterpolationFilters="sRGB">
      <feColorMatrix
        in="SourceGraphic"
        type="matrix"
        values="
          0  0  0 0 1
          0  0  0 0 1
          0  0  0 0 1
         -2 -2 -2 1 0"
        result="lettering"
      />
      <feComposite in="lettering" in2="SourceGraphic" operator="atop" />
    </filter>
  </svg>
)

export const ThemeToggle = ({ className = '' }) => {
  const [dark, setDark] = useState(() => {
    try {
      return document.documentElement.dataset.theme === 'dark'
    } catch {
      return false
    }
  })

  useEffect(() => {
    document.documentElement.dataset.theme = dark ? 'dark' : 'light'
    const meta = document.querySelector('meta[name="theme-color"]')
    if (meta) meta.content = dark ? '#08141e' : '#f5fafe'
    try {
      localStorage.setItem('arona-theme', dark ? 'dark' : 'light')
    } catch {}
  }, [dark])

  return (
    <button
      type="button"
      onClick={() => setDark((prev) => !prev)}
      aria-label={dark ? 'Mode terang' : 'Mode gelap'}
      aria-pressed={dark}
      title={dark ? 'Mode terang' : 'Mode gelap'}
      className={`admin-theme-btn ${className}`}
    >
      {dark ? (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <circle cx="12" cy="12" r="4" />
          <path d="M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1" />
        </svg>
      ) : (
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21 13A9 9 0 0 1 11 3a9 9 0 1 0 10 10Z" />
        </svg>
      )}
    </button>
  )
}
