import config from './config.js'

async function read(table, order, transform) {
  if (!config.url || !config.anonKey) return null
  try {
    const endpoint = new URL('/rest/v1/' + table, config.url)
    endpoint.searchParams.set('order', order)
    const options = {
      headers: { apikey: config.anonKey },
      signal: AbortSignal.timeout(6500),
      cache: 'no-store'
    }
    let response = await fetch(endpoint, options)
    if (response.status === 400) {
      const error = await response.json().catch(() => ({}))
      if (error.code === '42703') {
        // Older projects may not have the ordering columns yet.
        endpoint.searchParams.delete('order')
        response = await fetch(endpoint, options)
      }
    }
    if (!response.ok) throw Error('HTTP ' + response.status)
    return (await response.json()).map(transform)
  } catch (error) {
    console.warn('Tidak dapat memuat ' + table, error)
    return null
  }
}

export function fetchProjects() {
  return read('projects', 'featured.desc.nullslast,sort_order.asc,created_at.desc', transformProject)
}

export function fetchCertificates() {
  return read('certificates', 'sort_order.asc,issue_date.desc', transformCertificate)
}

function getMediaType(url) {
  const path = url.split(/[?#]/, 1)[0]
  if (/\.pdf$/i.test(path)) return 'pdf'
  if (/\.(mp4|webm|ogg)$/i.test(path)) return 'video'
  return url ? 'image' : 'none'
}

function transformProject(project) {
  const url = project.thumbnail_url || ''
  const mediaType = getMediaType(url)
  return {
    name: project.title,
    description: project.description,
    image: url,
    mediaType,
    tags: Array.isArray(project.tech_stack) ? project.tech_stack : [],
    github: project.github_url || '#',
    demo: project.demo_url || '#',
    status: project.status || 'COMPLETED',
    featured: project.featured || false,
  }
}

/**
 * Transform Supabase certificate data to portfolio format
 * @param {Object} cert - Supabase certificate object
 * @returns {Object} Transformed certificate
 */
function transformCertificate(cert) {
  const url = cert.image_url || ''
  const mediaType = getMediaType(url)
  return {
    name: cert.title,
    issuer: cert.issuer,
    description: cert.description,
    date: formatDate(cert.issue_date),
    image: url,
    mediaType,
    credentialId: cert.credential_id || '',
    verifyUrl: cert.verification_url || '#',
  }
}

/**
 * Format date to readable string
 * @param {string} dateString - ISO date string
 * @returns {string} Formatted date
 */
function formatDate(dateString) {
  if (!dateString) return ''
  try {
    const date = new Date(dateString + 'T00:00:00')
    return date.toLocaleDateString('id-ID', {
      year: 'numeric',
      month: 'short',
    })
  } catch (error) {
    return dateString
  }
}
