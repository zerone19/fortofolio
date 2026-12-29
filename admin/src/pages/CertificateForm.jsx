import { describeError } from '../lib/db-errors'
import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { validateEntry, validateFile } from '../lib/validation'
import { db } from '../lib/supabase'

export const CertificateForm = () => {
  const { id } = useParams()
  const isEdit = Boolean(id)
  const navigate = useNavigate()

  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(isEdit)
  const [imageFile, setImageFile] = useState(null)
  const [imagePreview, setImagePreview] = useState('')

  const [formData, setFormData] = useState({
    title: '',
    issuer: '',
    issue_date: '',
    credential_id: '',
    verification_url: '',
    description: '',
    image_url: '',
    sort_order: 0,
  })

  useEffect(() => {
    if (isEdit) {
      loadCertificate()
    }
  }, [id])

  const loadCertificate = async () => {
    try {
      setInitialLoading(true)
      const data = await db.certificates.getById(id)
      setFormData(data)
      const url = data.image_url || ''
      const isVideo = /\.(mp4|webm|ogg)$/i.test(url)
      const isPdf = /\.pdf$/i.test(url)
      const type = isVideo ? 'video' : isPdf ? 'pdf' : 'image'
      setImagePreview(url ? { url, type } : '')
    } catch (error) {
      console.error('Error loading certificate:', error)
      alert('Failed to load certificate')
      navigate('/certificates')
    } finally {
      setInitialLoading(false)
    }
  }

  useEffect(() => {
    if (imagePreview.url?.startsWith('blob:')) {
      return () => URL.revokeObjectURL(imagePreview.url)
    }
  }, [imagePreview])

  const handleImageChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      try {
        validateFile(file)
      } catch (error) {
        e.target.value = ''
        alert(error.message)
        return
      }
      setImageFile(file)
      const isVideo = file.type.startsWith('video/')
      const isPdf = file.type === 'application/pdf'
      const type = isVideo ? 'video' : isPdf ? 'pdf' : 'image'
      setImagePreview({ url: URL.createObjectURL(file), type })
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (loading) return
    setLoading(true)
    let uploaded

    try {
      validateEntry(formData, imageFile)
      let imageUrl = formData.image_url

      // Upload new image if selected
      if (imageFile) {
        uploaded = await db.storage.upload(imageFile, 'certificates')
        imageUrl = uploaded
      }

      const certData = {
        ...formData,
        image_url: imageUrl,
        // Postgres DATE kolom menolak "" -> harus null kalau kosong
        issue_date: formData.issue_date ? formData.issue_date : null,
      }

      if (isEdit) {
        await db.certificates.update(id, certData)
      } else {
        await db.certificates.create(certData)
      }

      navigate('/certificates')
    } catch (error) {
      // A rejected write leaves an orphan. Keep the file if the outcome is unknown.
      if (uploaded && /^(23|22|42501|PGRST204|PGRST205)/.test(error.code)) {
        await db.storage.delete(uploaded)
      }
      console.error('Error saving certificate:', error)
      alert('Failed to save certificate: ' + describeError(error))
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    )
  }

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          {isEdit ? 'Edit Certificate' : 'New Certificate'}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEdit ? 'Update certificate details' : 'Add a new certificate to your portfolio'}
        </p>
      </div>

      <form onSubmit={handleSubmit} className="bg-white rounded-xl border border-gray-200 shadow-sm p-6 space-y-6">
        {/* Title */}
        <div>
          <label htmlFor="certificate-title" className="block text-sm font-medium text-gray-700">Certificate Title *</label>
          <input id="certificate-title"
            type="text"
            required
            value={formData.title}
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
            placeholder="e.g. AWS Certified Solutions Architect"
          />
        </div>

        {/* Issuer */}
        <div>
          <label htmlFor="issuer-organization" className="block text-sm font-medium text-gray-700">Issuer / Organization *</label>
          <input id="issuer-organization"
            type="text"
            required
            value={formData.issuer}
            onChange={(e) => setFormData({ ...formData, issuer: e.target.value })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
            placeholder="e.g. Amazon Web Services, Dicoding, Coursera"
          />
        </div>

        {/* Issue Date */}
        <div>
          <label htmlFor="issue-date" className="block text-sm font-medium text-gray-700">Issue Date *</label>
          <input id="issue-date"
            type="date"
            required
            value={formData.issue_date}
            onChange={(e) => setFormData({ ...formData, issue_date: e.target.value })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
          />
        </div>

        {/* Media */}
        <div>
          <label htmlFor="certificate-media-image-video-pdf" className="block text-sm font-medium text-gray-700">Certificate Media (Image / Video / PDF) *</label>
          <div className="mt-2 flex items-center gap-6">
            {imagePreview ? (
              imagePreview.type === 'video' ? (
                <video
                  src={imagePreview.url}
                  controls
                  className="h-32 w-48 object-cover rounded-lg border border-gray-200 bg-black"
                />
              ) : imagePreview.type === 'pdf' ? (
                <a
                  href={imagePreview.url}
                  target="_blank"
                  rel="noopener"
                  className="h-32 w-48 flex items-center justify-center rounded-lg border border-gray-200 bg-slate-100 text-primary font-mono text-xs text-center px-2"
                >
                  PDF SELECTED<br />Click to open
                </a>
              ) : (
                <img
                  src={imagePreview.url}
                  alt="Preview"
                  className="h-32 w-48 object-cover rounded-lg border border-gray-200"
                />
              )
            ) : (
              <div className="h-32 w-48 bg-gray-100 rounded-lg border border-dashed border-gray-300 flex items-center justify-center text-gray-400">
                No media
              </div>
            )}
            <div>
              <input id="certificate-media-image-video-pdf"
                type="file"
                accept="image/jpeg,image/png,image/webp,video/mp4,video/webm,application/pdf"
                onChange={handleImageChange}
                className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
              />
              <p className="text-xs text-gray-500 mt-1">PNG, JPG, WebP, MP4, WebM, or PDF up to 5MB</p>
            </div>
          </div>
        </div>

        {/* Credential ID */}
        <div>
          <label htmlFor="credential-id-optional" className="block text-sm font-medium text-gray-700">Credential ID (Optional)</label>
          <input id="credential-id-optional"
            type="text"
            value={formData.credential_id || ''}
            onChange={(e) => setFormData({ ...formData, credential_id: e.target.value })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
            placeholder="e.g. ABC-12345-XYZ"
          />
        </div>

        {/* Verification URL */}
        <div>
          <label htmlFor="verification-url-optional" className="block text-sm font-medium text-gray-700">Verification URL (Optional)</label>
          <input id="verification-url-optional"
            type="url"
            value={formData.verification_url || ''}
            onChange={(e) => setFormData({ ...formData, verification_url: e.target.value })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
            placeholder="https://..."
          />
        </div>

        {/* Description */}
        <div>
          <label htmlFor="description-optional" className="block text-sm font-medium text-gray-700">Description (Optional)</label>
          <textarea id="description-optional"
            rows={3}
            value={formData.description || ''}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
            placeholder="Brief description of the certificate or skills covered..."
          />
        </div>

        {/* Sort Order */}
        <div>
          <label htmlFor="sort-order" className="block text-sm font-medium text-gray-700">Sort Order</label>
          <input id="sort-order"
            type="number"
            value={formData.sort_order || 0}
            onChange={(e) => setFormData({ ...formData, sort_order: parseInt(e.target.value) || 0 })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-primary focus:border-primary"
          />
        </div>

        {/* Actions */}
        <div className="flex justify-end gap-3 pt-4 border-t border-gray-200">
          <button
            type="button"
            onClick={() => navigate('/certificates')}
            className="px-6 py-2 border border-gray-300 rounded-lg text-sm font-medium text-gray-700 hover:bg-gray-50"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-2 bg-primary text-surface-dark rounded-lg text-sm font-medium hover:bg-primary/90 disabled:opacity-50"
          >
            {loading ? 'Saving...' : isEdit ? 'Update Certificate' : 'Create Certificate'}
          </button>
        </div>
      </form>
    </div>
  )
}
