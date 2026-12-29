import { defineConfig, loadEnv } from 'vite'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import { databaseConfig } from '../scripts/db-config.js'

export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL('../', import.meta.url))
  const shared = loadEnv(mode, root, 'VITE_SUPABASE_')
  const local = loadEnv(mode, fileURLToPath(new URL('.', import.meta.url)), 'VITE_SUPABASE_')
  const config = databaseConfig(shared.VITE_SUPABASE_URL || shared.VITE_SUPABASE_ANON_KEY ? shared : local)
  return {
    base: '/admin/',
    plugins: [react()],
    define: { __SUPABASE_CONFIG__: JSON.stringify(config) },
  }
})
