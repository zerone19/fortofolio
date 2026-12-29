import { databaseConfig } from '../scripts/db-config.js'
import { describeError } from '../admin/src/lib/db-errors.js'

import test from 'node:test'
import assert from 'node:assert/strict'
import { fetchProjects, fetchCertificates } from '../assets/js/api.js'
import data from '../assets/js/data.js'
import { validateFile, validateEntry } from '../admin/src/lib/validation.js'

test('local content contains three linked components', () => {
  assert.equal(data.projects.length, 3)
  for (const p of data.projects) assert.match(p.github, /^https:\/\/github.com\//)
})

test('featured comes first and public names map to database columns', async t => {
  t.mock.method(globalThis, 'fetch', async (url, options) => {
    assert.ok(options.headers.apikey)
    assert.equal(url.pathname, '/rest/v1/projects')
    assert.match(url.searchParams.get('order'), /^featured.desc/)
    return Response.json([{ title: 'CMS', featured: true, tech_stack: ['React'] }])
  })
  const [item] = await fetchProjects()
  assert.equal(item.name, 'CMS')
  assert.equal(item.featured, true)
  assert.deepEqual(item.tags, ['React'])
})

test('empty response and failed request have distinct results', async t => {
  t.mock.method(console, 'warn', () => {})
  t.mock.method(globalThis, 'fetch', async url => url.pathname.endsWith('projects')
    ? Response.json([]) : new Response(null, {status: 503}))
  assert.deepEqual(await fetchProjects(), [])
  assert.equal(await fetchCertificates(), null)
})

test('credentials support verification and PDF', async t => {
  t.mock.method(globalThis, 'fetch', async () => Response.json([{
    title: 'Course', image_url: 'https://example.org/test.pdf', verification_url: 'https://example.org',
    issue_date: '2026-01-01'
  }]))
  const [cert] = await fetchCertificates()
  assert.equal(cert.mediaType, 'pdf')
  assert.equal(cert.verifyUrl, 'https://example.org')
  assert.match(cert.date, /2026/)
})

test('upload type, extension, size and required project fields', () => {
  const file = {name: 'a.JPG', type: 'image/jpeg', size: 5242880}
  validateFile(file)
  assert.throws(() => validateFile({...file, name: 'a.html'}))
  assert.throws(() => validateFile({...file, size: 5242881}))
  const project = {title: 'CMS', description: 'Admin', tech_stack: ['React']}
  validateEntry(project, file)
  assert.throws(() => validateEntry(project))
  assert.throws(() => validateEntry({...project, tech_stack: []}, file))
  assert.throws(() => validateEntry({...project, demo_url: 'javascript:foo'}, file))
  assert.throws(() => validateEntry({title: 'Course', issuer: 'Test'}, file))
  validateEntry({title: 'Course', issuer: 'Test', issue_date: '2026-01-01'}, file)
})

test('public and admin builds accept only paired browser configuration', () => {
  const env = {VITE_SUPABASE_URL: 'http://localhost:8000/', VITE_SUPABASE_ANON_KEY: 'sb_publishable_example'}
  assert.equal(databaseConfig(env).url, 'http://localhost:8000')
  assert.throws(() => databaseConfig({...env, VITE_SUPABASE_URL: ''}))
  assert.throws(() => databaseConfig({...env, VITE_SUPABASE_ANON_KEY: 'sb_secret_example'}))
  const payload = Buffer.from(JSON.stringify({role:'anon'})).toString('base64url')
  assert.equal(databaseConfig({...env, VITE_SUPABASE_ANON_KEY: 'a.' + payload + '.c'}).url, 'http://localhost:8000')
})

test('distinguishes failed login, missing schema, access denial, and duplicate keys', () => {
  assert.match(describeError({code:'invalid_credentials'}), /password/)
  assert.match(describeError({code:'PGRST202'}), /verification/)
  assert.match(describeError({code:'42501'}), /Permission/)
  assert.match(describeError({code:'23505'}), /slug/)
})

test('read existing projects even when an old schema lacks a sort column', async t => {
  const attempts = []
  t.mock.method(globalThis, 'fetch', async url => {
    attempts.push(url.searchParams.has('order'))
    if (attempts.length === 1) return Response.json({code:'42703'}, {status:400})
    return Response.json([{title: 'Existing project'}])
  })
  const [item] = await fetchProjects()
  assert.deepEqual(attempts, [true, false])
  assert.equal(item.name, 'Existing project')
})

test('PDF preview keeps the signed URL while detecting its extension', async t => {
  const url = 'https://example.org/course.PDF?token=sample#page=1'
  t.mock.method(globalThis, 'fetch', async () => Response.json([{ title: 'Course', image_url: url }]))
  const [cert] = await fetchCertificates()
  assert.equal(cert.mediaType, 'pdf')
  assert.equal(cert.image, url)
})

test('renders only the first PDF page and releases resources on success or failure', async () => {
  const { firstPage } = await import('../assets/js/pdf-preview.js')
  const canvas = { getContext: () => ({}) }
  const page = {
    getViewport: ({ scale }) => ({ width: 1200 * scale, height: 800 * scale }),
    render(options) {
      assert.equal(options.canvas, canvas)
      assert.equal(options.viewport.width, 1080)
      return { promise: Promise.resolve() }
    }
  }
  let released = 0
  const task = {
    promise: Promise.resolve({ getPage: number => {
      assert.equal(number, 1)
      return page
    } }),
    destroy: () => { released++ }
  }
  const pdf = { getDocument: () => task }
  await firstPage(pdf, 'https://example.org/a.pdf', canvas)
  assert.equal(canvas.height, 720)
  task.promise = Promise.reject(new Error('unavailable'))
  await assert.rejects(firstPage(pdf, 'https://example.org/b.pdf', canvas), /unavailable/)
  assert.equal(released, 2)
})
