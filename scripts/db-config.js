import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'
import defaults from '../assets/js/config.js'

export function databaseConfig(env = process.env) {
  const { VITE_SUPABASE_URL: url, VITE_SUPABASE_ANON_KEY: anonKey } = env
  if (!!url !== !!anonKey) throw Error('Isi URL dan kunci publik Supabase berpasangan.')
  const config = url ? { url, anonKey } : defaults
  const endpoint = new URL(config.url)
  if (!['https:', 'http:'].includes(endpoint.protocol) || endpoint.username || endpoint.password ||
      endpoint.pathname !== '/' || endpoint.search || endpoint.hash) throw Error('Periksa URL proyek Supabase.')
  if (!config.anonKey.startsWith('sb_publishable_')) {
    const payload = Buffer.from(config.anonKey.split('.')[1] || '', 'base64url').toString()
    let role
    try { role = JSON.parse(payload).role } catch {}
    if (role !== 'anon') throw Error('Gunakan publishable key atau anon key.')
  }
  return { url: endpoint.origin, anonKey: config.anonKey }
}

export function loadDatabaseConfig() {
  const file = fileURLToPath(new URL('../.env', import.meta.url))
  if (existsSync(file)) process.loadEnvFile(file)
  return databaseConfig()
}
