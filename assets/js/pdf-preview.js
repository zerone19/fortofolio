// The public build serves PDF.js and its worker from the same origin.
const base = new URL('../pdfjs/', import.meta.url)
let library
async function loadLibrary() {
  const pdf = await import(new URL('pdf.js', base).href)
  pdf.GlobalWorkerOptions.workerSrc = new URL('pdf.worker.js', base).href
  return pdf
}

export async function firstPage(pdf, url, canvas) {
  const task = pdf.getDocument({
    url,
    isEvalSupported: false,
    cMapUrl: new URL('cmaps/', base).href,
    cMapPacked: true,
    standardFontDataUrl: new URL('standard_fonts/', base).href,
    wasmUrl: new URL('wasm/', base).href,
  })
  try {
    const document = await task.promise
    const page = await document.getPage(1)
    const { width, height } = page.getViewport({ scale: 1 })
    const viewport = page.getViewport({ scale: Math.min(1080 / width, 900 / height) })
    canvas.width = Math.ceil(viewport.width)
    canvas.height = Math.ceil(viewport.height)
    await page.render({ canvas, canvasContext: canvas.getContext('2d'), viewport }).promise
  } finally {
    await task.destroy()
  }
}

async function showPreview(link) {
  const canvas = document.createElement('canvas')
  canvas.setAttribute('aria-hidden', 'true')
  try {
    library ??= loadLibrary()
    await firstPage(await library, link.href, canvas)
    link.replaceChildren(canvas)
  } catch {
    // Keep the direct link usable for restricted or password-protected documents.
    link.textContent = 'Buka PDF ↗'
  }
}

const observer = typeof IntersectionObserver === 'undefined' ? null :
  new IntersectionObserver(entries => {
    for (const entry of entries) {
      if (!entry.isIntersecting) continue
      observer.unobserve(entry.target)
      showPreview(entry.target)
    }
  }, { rootMargin: '350px' })

export function pdfPreview(item) {
  const link = document.createElement('a')
  link.className = 'media pdf-preview'
  link.href = item.image
  link.target = '_blank'
  link.rel = 'noopener noreferrer'
  link.setAttribute('aria-label', 'Buka PDF ' + item.name + ' di tab baru')
  link.textContent = 'Memuat pratinjau…'
  if (observer) observer.observe(link)
  else showPreview(link)
  return link
}
