import { chmod, cp, mkdir, copyFile, writeFile } from 'node:fs/promises'
import { existsSync } from 'node:fs'
import { loadDatabaseConfig } from './db-config.js'

const config = loadDatabaseConfig()
for (const dir of ['js', 'css', 'img']) await mkdir('dist/assets/' + dir, { recursive: true })
for (const path of ['index.html','assets/css/site.css','assets/js/data.js','assets/js/main.js',
  'assets/js/pdf-preview.js','assets/js/api.js','assets/img/hero-photo.svg','assets/img/brand-logo.svg',
  'assets/img/circuit.svg','assets/img/mark.svg']) {
  await copyFile(path, 'dist/' + path)
  await chmod('dist/' + path, 0o644)
}
await writeFile('dist/assets/js/config.js', 'export default ' + JSON.stringify(config) + '\n')

const pdf = 'node_modules/pdfjs-dist'
const output = 'dist/assets/pdfjs'
if (existsSync(pdf + '/legacy/build/pdf.mjs')) {
  await mkdir(output, { recursive: true })
  for (const name of ['pdf', 'pdf.worker']) {
    await copyFile(pdf + '/legacy/build/' + name + '.mjs', output + '/' + name + '.js')
  }
  for (const name of ['LICENSE', 'cmaps', 'standard_fonts', 'wasm']) {
    await cp(pdf + '/' + name, output + '/' + name, { recursive: true })
  }
} else {
  console.warn('Untuk mengaktifkan pratinjau PDF, jalankan npm run setup:pdf sebelum build.')
}
