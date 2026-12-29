import { loadDatabaseConfig } from './db-config.js'

const config = loadDatabaseConfig()
console.log('Supabase', config.url)
const tables = {
  projects: 'id,title,slug,description,thumbnail_url,tech_stack,github_url,demo_url,status,featured,project_date,sort_order,created_at,updated_at',
  certificates: 'id,title,issuer,issue_date,credential_id,verification_url,description,image_url,sort_order,created_at,updated_at'
}
async function check(label, path, count = false) {
  try {
    const res = await fetch(config.url + path, {
      headers: { apikey: config.anonKey, ...(count && { Prefer: 'count=exact' }) },
      signal: AbortSignal.timeout(10000), redirect: 'error'
    })
    if (!res.ok) {
      const body = await res.json().catch(() => ({}))
      throw Error('HTTP ' + res.status + ' ' + (body.code || ''))
    }
    const body = await res.json()
    if (count && !Array.isArray(body)) throw Error('Respons Data API tidak sesuai.')
    console.log(label, count ? 'baris publik: ' + (res.headers.get('content-range')?.split('/')[1] ?? '?') : 'tersedia')
  } catch (err) {
    console.error(label, err.cause?.code || err.message)
    process.exitCode = 1
  }
}
await Promise.all([
  check('Auth', '/auth/v1/settings'),
  ...Object.entries(tables).map(([name, fields]) => check(name, '/rest/v1/' + name + '?select=' + fields + '&limit=1', true))
])
