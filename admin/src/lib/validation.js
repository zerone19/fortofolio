const mediaTypes = {
  'image/jpeg': ['jpg', 'jpeg'],
  'image/png': ['png'],
  'image/webp': ['webp'],
  'video/mp4': ['mp4'],
  'video/webm': ['webm'],
  'application/pdf': ['pdf'],
}

export function validateFile(file) {
  const ext = file.name.split('.').pop().toLowerCase()
  if (!mediaTypes[file.type]?.includes(ext)) throw Error('Unsupported file format.')
  if (!file.size || file.size > 5 * 1024 ** 2) throw Error('Select a non-empty file up to 5 MB.')
}

export function validateEntry(data, file) {
  if (!data.title.trim()) throw Error('Enter a title.')
  if (data.tech_stack) {
    if (!data.description.trim() || !data.tech_stack.some(tag => tag.trim())) {
      throw Error('Enter a description and at least one technology.')
    }
    if (!file && !data.thumbnail_url) throw Error('Select a project thumbnail.')
  } else {
    if (!data.issuer.trim() || !data.issue_date) throw Error('Enter the issuer and issue date.')
    if (!file && !data.image_url) throw Error('Select a certificate file.')
  }
  for (const url of [data.github_url, data.demo_url, data.verification_url]) {
    if (url && !/^https?:\/\//i.test(url)) throw Error('Use an HTTP or HTTPS link.')
  }
  if (file) validateFile(file)
}
