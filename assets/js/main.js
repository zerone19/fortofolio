import { pdfPreview } from './pdf-preview.js'
import data from './data.js'
import { fetchProjects, fetchCertificates } from './api.js'

const byId = id => document.getElementById(id)
const reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches

function node(tag, text, className) {
  const item = document.createElement(tag)
  if (text) item.textContent = text
  if (className) item.className = className
  return item
}

function icon(id, className) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg')
  svg.setAttribute('aria-hidden', 'true')
  if (className) svg.setAttribute('class', className)
  const use = document.createElementNS(svg.namespaceURI, 'use')
  use.setAttribute('href', '#' + id)
  svg.append(use)
  return svg
}

function corners(all = false) {
  const names = all ? ['corner-tl', 'corner-tr', 'corner-bl', 'corner-br'] : ['corner-tl', 'corner-br']
  return names.map(cls => {
    const el = node('div', '', cls)
    el.setAttribute('aria-hidden', 'true')
    return el
  })
}

function extLink(label, url, className) {
  if (!/^https?:\/\//i.test(url)) return null
  const a = node('a', label, className)
  a.href = url
  a.target = '_blank'
  a.rel = 'noopener noreferrer'
  return a
}

function chips(values, cyan = false) {
  const list = node('div', '', cyan ? 'chips cyan-chips' : 'chips')
  for (const value of values) list.append(node('span', value))
  return list
}

// Subtle scroll reveal observer (never hides hero above the fold)
const revealObserver = (!reduceMotion && 'IntersectionObserver' in window)
  ? new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        entry.target.classList.add('is-visible')
        revealObserver.unobserve(entry.target)
      }
    }, { threshold: 0.08, rootMargin: '0px 0px -24px 0px' })
  : null

function markReveal(el, index = 0) {
  if (!el || !revealObserver) return el
  el.classList.add('reveal')
  el.style.setProperty('--d', `${Math.min(index, 4) * 55}ms`)
  revealObserver.observe(el)
  return el
}

const { profile, about, contact } = data

// Hero & Footer
const heroTitle = byId('hero-title')
heroTitle.replaceChildren(
  (profile.name || 'ASCJUL NUR HIDAYAH').toUpperCase(),
  node('span', (profile.title || 'DEVELOPER // PROGRAMMER').toUpperCase(), 'accent')
)
byId('location').textContent = (profile.location || 'KENDARI, INDONESIA').toUpperCase()
byId('bio').textContent = profile.heroBio || ''
byId('copyright').textContent = `©${new Date().getFullYear()} PROJECT : ARONA // ALL RIGHTS RESERVED`

const socialBox = byId('social')
for (const [name, key] of [['GitHub', 'github'], ['LinkedIn', 'linkedin'], ['Instagram', 'instagram'], ['Facebook', 'facebook']]) {
  const url = contact[key]
  const a = extLink('', url, 'social-link')
  if (!a) continue
  a.setAttribute('aria-label', name)
  a.title = name
  a.append(icon(key))
  socialBox.append(a)
}

// About
const aboutGrid = node('div', '', 'about-grid')
const aboutLeft = node('div', '', 'about-left')

const bgBlock = node('div', '', 'about-block')
bgBlock.append(node('h3', '// BACKGROUND', 'mono-label'), node('p', about.background || ''))

const journeyBlock = node('div', '', 'about-block')
journeyBlock.append(node('h3', '// JOURNEY', 'mono-label'), node('p', about.journey || ''))

const interestsBlock = node('div', '', 'about-block')
interestsBlock.append(node('h3', '// INTERESTS', 'mono-label'), chips(about.interests || [], true))

aboutLeft.append(bgBlock, journeyBlock, interestsBlock)

const directive = node('div', '', 'blueprint-plate directive-card')
directive.append(
  ...corners(),
  node('div', 'CORE_DIRECTIVE', 'mono-code'),
  node('p', `"${about.philosophy || ''}"`, 'directive-quote')
)

// Swiss telemetry strip derived from data.js
const primaryEdu = (data.education || [])[0]
const telemetryItems = [
  { key: 'LOCATION', val: (profile.location || 'Kendari, ID').replace('Indonesia', 'ID') },
  { key: 'EDUCATION', val: primaryEdu ? 'UMK · STI' : '—' },
  { key: 'GPA', val: primaryEdu?.gpa || '—' },
  { key: 'FOCUS', val: 'Web · DevOps' }
]
const telemetryGrid = node('div', '', 'telemetry-grid')
for (const t of telemetryItems) {
  const cell = node('div', '', 'telemetry-cell')
  cell.append(node('div', t.key, 'telemetry-key'), node('div', t.val, 'telemetry-val'))
  telemetryGrid.append(cell)
}
directive.append(telemetryGrid)

aboutGrid.append(markReveal(aboutLeft, 0), markReveal(directive, 1))
byId('about-body').append(aboutGrid)

// Journey timeline
function timelineEntry(meta, title, description, idx = 0) {
  const item = node('div', '', 'tl-item')
  const dot = node('div', '', 'tl-dot')
  dot.setAttribute('aria-hidden', 'true')
  item.append(dot, node('div', meta, 'tl-meta'), node('h3', title, 'tl-title'))
  if (description) item.append(node('p', description, 'tl-desc'))
  return markReveal(item, idx)
}

const journeyLine = node('div', '', 'timeline')
;(data.journey || []).forEach((j, idx) => {
  journeyLine.append(timelineEntry(j.year || '', (j.title || '').toUpperCase(), j.desc || '', idx))
})
byId('journey-body').append(journeyLine)

// Skills
const skillsGrid = node('div', '', 'cards-2')
;(data.skills || []).forEach((skill, idx) => {
  const card = node('div', '', 'blueprint-plate skill-card')
  const head = node('div', '', 'skill-head')
  head.append(
    node('h3', (skill.category || '').toUpperCase(), 'mono-title'),
    node('span', `SET_0${idx + 1}`, 'mono-code')
  )
  card.append(...corners(), head, chips((skill.items || []).map(it => it.name)))
  skillsGrid.append(markReveal(card, idx))
})
byId('skills-body').append(skillsGrid)

// Experience timeline
const expLine = node('div', '', 'timeline')
;[...(data.experience || [])].reverse().forEach((job, idx) => {
  const meta = `${job.start || ''} // ${job.end || ''}  —  ${job.org || ''}`
  expLine.append(timelineEntry(meta, job.role || '', job.description || '', idx))
})
byId('experience-body').append(expLine)

// Education
const eduGrid = node('div', '', 'cards-2')
;(data.education || []).forEach((school, idx) => {
  const card = node('div', '', 'blueprint-plate edu-card')
  card.append(...corners(), node('div', school.period || '', 'mono-meta'))
  const bits = []
  if (school.status) bits.push(school.status)
  if (school.gpa) bits.push(`GPA: ${school.gpa}`)
  if (bits.length) card.append(node('div', bits.join(' · '), 'edu-accent'))
  card.append(
    node('h3', school.institution || '', 'edu-title'),
    node('p', (school.program || '').toUpperCase(), 'mono-sub'),
    node('p', school.description || '', 'card-desc')
  )
  eduGrid.append(markReveal(card, idx))
})
byId('education-body').append(eduGrid)

// Achievements (hidden if empty)
const achList = data.achievements || []
byId('achievements').hidden = !achList.length
if (achList.length) {
  const achGrid = node('div', '', 'cards-3')
  achList.forEach((award, idx) => {
    const card = node('div', '', 'blueprint-plate edu-card')
    card.append(
      ...corners(),
      icon('award', 'award-icon'),
      node('div', `${award.date || ''}${award.org ? ' — ' + award.org : ''}`, 'mono-meta'),
      node('h3', award.title || award.name || '', 'card-title'),
      node('p', award.description || '', 'card-desc')
    )
    achGrid.append(markReveal(card, idx))
  })
  byId('awards').append(achGrid)
}

// Contact
const contactBody = byId('contact-body')
contactBody.append(node('p', contact.note || 'Mari berdiskusi dan membangun sesuatu yang bermanfaat bersama.', 'contact-note'))
const contactGrid = node('div', '', 'contact-grid')
const contactItems = [
  { icon: 'mail', label: 'EMAIL', value: contact.email, href: contact.email ? 'mailto:' + contact.email : '', external: false },
  { icon: 'github', label: 'GITHUB', value: 'github.com/zerone19', href: contact.github, external: true },
  { icon: 'linkedin', label: 'LINKEDIN', value: 'Ascjul Nur Hidayah', href: contact.linkedin, external: true },
  { icon: 'instagram', label: 'INSTAGRAM', value: '@asc_nasibungkus', href: contact.instagram, external: true },
  { icon: 'facebook', label: 'FACEBOOK', value: 'Facebook Profile', href: contact.facebook, external: true },
]
contactItems.forEach((item, idx) => {
  if (!item.href) return
  const isSafe = item.external ? /^https?:\/\//i.test(item.href) : /^mailto:/i.test(item.href)
  if (!isSafe) return
  const card = node('a', '', 'blueprint-plate contact-card')
  card.href = item.href
  if (item.external) {
    card.target = '_blank'
    card.rel = 'noopener noreferrer'
  }
  const textWrap = node('div', '', 'contact-text')
  textWrap.append(node('div', item.label, 'mono-code'), node('div', item.value, 'contact-value'))
  const arrow = node('span', item.external ? '↗' : '→', 'contact-arrow')
  arrow.setAttribute('aria-hidden', 'true')
  card.append(...corners(), icon(item.icon, 'contact-icon'), textWrap, arrow)
  contactGrid.append(markReveal(card, idx))
})
contactBody.append(contactGrid)

// Dialog & Media
const dialog = document.querySelector('dialog')
dialog.addEventListener('close', () => byId('preview').replaceChildren())

function mediaNode(item, addScanlines = false) {
  const wrap = node('div', '', 'media-frame')
  const inner = node('div', '', 'media-inner')
  const type = item.mediaType || 'image'
  const validImg = /^https?:\/\//i.test(item.image || '') || item.image === 'assets/img/brand-logo.svg'

  if (!validImg) {
    const label = item.tags?.[0] === 'React' ? '</>' : item.tags?.[0] === 'PostgreSQL' ? '{ SQL }' : (item.name || 'NO PREVIEW')
    inner.append(node('div', label, 'art'))
  } else if (type === 'pdf') {
    inner.append(pdfPreview(item))
  } else {
    const btn = node('button', '', 'media-btn')
    btn.type = 'button'
    btn.setAttribute('aria-label', 'Pratinjau ' + (item.name || 'media'))
    if (type === 'image') {
      const img = node('img')
      img.alt = item.name || ''
      img.loading = 'lazy'
      img.onerror = () => btn.replaceWith(node('div', 'IMG UNAVAILABLE', 'art art-sm'))
      img.src = item.image
      btn.append(img)
    } else {
      btn.append(node('span', '▶ PLAY VIDEO'))
    }
    const overlay = node('span', '', 'media-overlay')
    overlay.setAttribute('aria-hidden', 'true')
    overlay.append(node('span', type === 'video' ? 'PLAY VIDEO ↗' : 'VIEW IMAGE ↗', 'media-pill'))
    btn.append(overlay)
    btn.addEventListener('click', () => {
      const view = node(type === 'video' ? 'video' : 'img')
      if (type === 'video') view.controls = true
      view.alt = item.name || ''
      view.src = item.image
      byId('preview').replaceChildren(view)
      dialog.showModal()
    })
    inner.append(btn)
  }

  if (addScanlines) {
    const scan = node('div', '', 'scanlines')
    scan.setAttribute('aria-hidden', 'true')
    inner.append(scan)
  }
  wrap.append(inner)
  return wrap
}

function skeletonGrid(isProject) {
  const count = isProject ? 2 : 3
  const grid = node('div', '', isProject ? 'cards-2' : 'cards-3')
  grid.setAttribute('aria-hidden', 'true')
  for (let i = 0; i < count; i++) {
    const card = node('div', '', 'skeleton-card' + (isProject ? '' : ' skeleton-cert'))
    const media = node('div', '', 'skel-media')
    const body = node('div', '', 'skel-body')
    body.append(
      node('div', '', 'skel-line skel-title'),
      node('div', '', 'skel-line'),
      node('div', '', 'skel-line skel-short')
    )
    card.append(media, body)
    grid.append(card)
  }
  return grid
}

function projectCard(item, idx = 0) {
  const card = node('article', '', 'project-card')
  const statusText = (item.status || 'ACTIVE').replaceAll('_', ' ')
  const badgeCls = item.status === 'ARCHIVED'
    ? 'status-badge badge-yellow'
    : item.status === 'PLANNED'
      ? 'status-badge badge-muted'
      : 'status-badge badge-cyan'
  const badgeLabel = item.featured ? `FEATURED · ${statusText}` : statusText
  card.append(node('div', badgeLabel, badgeCls))
  card.append(mediaNode(item, true))

  const body = node('div', '', 'card-body')
  body.append(
    node('h3', (item.name || '').toUpperCase(), 'card-title-lg'),
    node('p', item.description || '', 'card-desc'),
    chips(item.tags || [], true)
  )

  const actions = node('div', '', 'card-actions')
  const srcLink = extLink('SOURCE', item.github, 'btn-outline-sm')
  const demoLink = extLink('LIVE DEMO', item.demo, 'btn-cyan-sm')
  if (srcLink) actions.append(srcLink)
  if (demoLink) actions.append(demoLink)
  if (actions.childElementCount) body.append(actions)

  card.append(body)
  return markReveal(card, idx)
}

function certificateCard(item, idx = 0) {
  const card = node('article', '', 'cert-card')
  card.append(mediaNode(item, false))

  const body = node('div', '', 'card-body')
  body.append(
    node('h3', item.name || '', 'card-title'),
    node('p', item.issuer || '', 'mono-sub')
  )
  const meta = [item.date || '']
  if (item.credentialId) meta.push('ID: ' + item.credentialId)
  if (meta.filter(Boolean).length) body.append(node('p', meta.filter(Boolean).join(' · '), 'mono-code'))
  if (item.description) body.append(node('p', item.description, 'card-desc'))

  const verify = extLink('VERIFY ↗', item.verifyUrl, 'verify-link')
  if (verify) {
    const actions = node('div', '', 'card-actions')
    actions.append(verify)
    body.append(actions)
  }

  card.append(body)
  return markReveal(card, idx)
}

async function collection(id, fetchItems, fallback) {
  const root = byId(id)
  const isProject = id === 'work'
  root.replaceChildren(skeletonGrid(isProject))

  const result = await fetchItems()
  const items = result ?? fallback
  root.replaceChildren()

  if (result === null) {
    const notice = node('div', '', 'notice-bar')
    if (isProject) notice.append(node('span', 'PRATINJAU LOKAL // TIGA KOMPONEN PROJECT ARONA', 'mono-code'))
    const retry = node('button', 'COBA LAGI', 'btn-cyan-sm')
    retry.type = 'button'
    retry.onclick = () => collection(id, fetchItems, fallback)
    notice.append(retry)
    root.append(notice)
  }

  if (!items.length) {
    root.append(node('p', result ? 'BELUM ADA ENTRI.' : 'DATA BELUM DAPAT DIMUAT.', 'mono-code empty-note'))
    return
  }

  const grid = node('div', '', isProject ? 'cards-2' : 'cards-3')
  items.forEach((item, idx) => {
    grid.append(isProject ? projectCard(item, idx) : certificateCard(item, idx))
  })
  root.append(grid)
}

collection('work', fetchProjects, data.projects)
collection('credentials', fetchCertificates, data.certificates)

// Theme toggle
const theme = byId('theme')
function setTheme(dark) {
  document.documentElement.dataset.theme = dark ? 'dark' : 'light'
  theme.setAttribute('aria-pressed', String(dark))
  theme.setAttribute('aria-label', dark ? 'Mode terang' : 'Mode gelap')
  theme.querySelector('use').setAttribute('href', dark ? '#sun' : '#moon')
  document.querySelector('meta[name="theme-color"]').content = dark ? '#08141e' : '#f5fafe'
}
setTheme(document.documentElement.dataset.theme === 'dark')
theme.onclick = () => {
  setTheme(theme.getAttribute('aria-pressed') !== 'true')
  try { localStorage.setItem('arona-theme', document.documentElement.dataset.theme) } catch {}
}

// Nav scroll-spy & GPU-composited scroll progress bar
const navLinks = [...byId('nav').querySelectorAll('a')]
const scrollBar = byId('scroll-bar')

function updateScrollUI() {
  const maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight)
  const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll))
  if (scrollBar && !reduceMotion) {
    scrollBar.style.transform = `scaleX(${progress.toFixed(4)})`
  }

  const bottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2
  const current = bottom
    ? navLinks.at(-1)
    : navLinks.findLast(link => {
        const target = document.querySelector(link.hash)
        return target && target.getBoundingClientRect().top <= 140
      }) || navLinks[0]
  if (!current || current.hasAttribute('aria-current')) return
  for (const link of navLinks) link.removeAttribute('aria-current')
  current.setAttribute('aria-current', 'location')
}
document.addEventListener('scroll', updateScrollUI, { passive: true })
document.addEventListener('DOMContentLoaded', updateScrollUI)

// Mobile navigation drawer
const menu = byId('menu')
function toggle(open) {
  menu.setAttribute('aria-expanded', String(open))
  byId('nav').classList.toggle('open', open)
  document.documentElement.classList.toggle('menu-open', open)
}
menu.onclick = () => {
  const open = menu.getAttribute('aria-expanded') !== 'true'
  toggle(open)
  if (open) navLinks[0].focus()
}
for (const navLink of navLinks) {
  navLink.addEventListener('click', () => toggle(false))
}
document.addEventListener('click', event => {
  if (!menu.contains(event.target) && !byId('nav').contains(event.target)) toggle(false)
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) toggle(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggle(false)
    menu.focus()
  }
})
