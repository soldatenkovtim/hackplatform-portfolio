'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useBbRootAdmin } from '@/features/bug-bounty-admin/ui/use-bb-root-admin'
import { BugBountyAdminShell } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-shell'
import { adminFetchOpts } from '@/lib/admin-fetch-opts'
import { Button, Input } from '@/shared/ui'
import { AdminTagEditor } from '@/widgets/admin/tag-editor'
import { Dataset } from '@/entities/dataset/types'
import { ArrowLeft, Save, Upload, FileText, X, ExternalLink } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const GRADIENT_BTN = { background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)', color: '#FFF' }
const DARK_CARD = { backgroundColor: 'rgba(255, 255, 255, 0.03)', borderLeft: '4px solid rgba(168, 85, 247, 0.5)', borderRadius: '12px', padding: '24px' }
const ALLOWED_FORMATS_EDIT = 'CSV, JSON, Parquet, Excel (.xlsx, .xls), SQL, TXT, ZIP, GZ. Макс. 100 МБ.'

export default function EditDatasetPage() {
  const ready = useBbRootAdmin()
  const router = useRouter()
  const params = useParams()
  const [dataset, setDataset] = useState<Dataset | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const hasLoaded = useRef(false)

  const [title, setTitle] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [source, setSource] = useState('')
  const [size, setSize] = useState('')
  const [downloadUrl, setDownloadUrl] = useState('')
  const [author, setAuthor] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [newFile, setNewFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const loadDataset = async () => {
    if (hasLoaded.current) return
    const rawId = params?.id
    const datasetId = Array.isArray(rawId) ? rawId[0] : rawId
    if (!datasetId || typeof datasetId !== 'string') {
      router.replace('/admin/bug-bounty?section=tools')
      return
    }
    hasLoaded.current = true
    try {
      setLoading(true)
      const response = await fetch('/api/admin/datasets', adminFetchOpts)
      if (!response.ok) throw new Error('Loading error')
      const list = await response.json()
      const found = list.find((d: Dataset) => d.id === datasetId)
      if (found) {
        setDataset(found)
        setTitle(found.title || '')
        setShortDescription(found.shortDescription || '')
        setDescription(found.description || '')
        setSource(found.source || 'user')
        setSize(found.size || 'medium')
        setDownloadUrl(found.downloadUrl || '')
        setAuthor(found.author || '')
        setTags(found.tags || [])
      } else {
        router.replace('/admin/bug-bounty?section=tools')
      }
    } catch (err) {
      console.error('Error loading dataset:', err)
      router.replace('/admin/bug-bounty?section=tools')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    if (!ready) return
    hasLoaded.current = false
    void loadDataset()
  }, [ready, params?.id])

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) setNewFile(f)
  }

  const clearNewFile = () => {
    setNewFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const rawId = params?.id
    const datasetId = Array.isArray(rawId) ? rawId[0] : rawId
    if (!datasetId || typeof datasetId !== 'string') {
      setError('Invalid page address')
      return
    }
    setSaving(true)
    setError('')
    try {
      let finalUrl = downloadUrl.trim()
      if (newFile) {
        const formData = new FormData()
        formData.append('file', newFile)
        const uploadRes = await fetch('/api/admin/datasets/upload', {
          ...adminFetchOpts,
          method: 'POST',
          body: formData,
        })
        if (!uploadRes.ok) {
          const data = await uploadRes.json().catch(() => ({}))
          throw new Error(data.error || 'Loading error файла')
        }
        const { url } = await uploadRes.json()
        finalUrl = url.startsWith('http') ? url : `${typeof window !== 'undefined' ? window.location.origin : ''}${url}`
      }

      const res = await fetch(`/api/admin/datasets/${datasetId}`, {
        ...adminFetchOpts,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          shortDescription: shortDescription || description?.slice(0, 150) || '',
          description,
          source: source || 'user',
          size: size || 'medium',
          downloadUrl: finalUrl || undefined,
          author: author || '',
          tags: tags.length > 0 ? tags : undefined,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Save error')
      }
      router.push('/admin/bug-bounty?section=tools')
    } catch (err: any) {
      setError(err.message || 'Save error')
    } finally {
      setSaving(false)
    }
  }

  if (!ready || loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center bg-zinc-950 text-sm text-zinc-500">
        Loading…
      </div>
    )
  }

  if (!dataset) return null

  return (
    <BugBountyAdminShell title="Edit dataset">
      <section className="py-20" style={{ backgroundColor: '#0D0512', marginTop: '35px' }}>
        <div style={{ width: '100%', maxWidth: '896px', margin: '0 auto', paddingLeft: '24px', paddingRight: '24px' }} className="md:px-20 lg:px-[155px]">
          <div className="mb-10">
            <Link href="/admin/bug-bounty?section=tools">
              <Button
                variant="secondary"
                size="sm"
                className="flex items-center gap-2 mb-6"
                style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', border: '1px solid rgba(255, 255, 255, 0.2)' }}
                onMouseEnter={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.15)' }}
                onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = 'rgba(255, 255, 255, 0.1)' }}
              >
                <ArrowLeft className="w-4 h-4" />
                Back to datasets
              </Button>
            </Link>
            <h1
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`}
              style={{ color: '#FFF', fontFamily: 'Inter Tight, sans-serif', fontWeight: 400, lineHeight: '1.15' }}
            >
              Edit dataset
            </h1>
            <p className="mt-2 text-lg" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>{dataset.title}</p>
          </div>

          <form onSubmit={handleSubmit} className="admin-competition-form space-y-6">
            {error && (
              <div className="px-5 py-4 rounded-lg" style={{ backgroundColor: 'rgba(239, 68, 68, 0.1)', border: '1px solid rgba(239, 68, 68, 0.3)', color: '#FCA5A5' }}>
                {error}
              </div>
            )}

            <div className="p-6 rounded-xl border-l-4" style={DARK_CARD as React.CSSProperties}>
              <h2 className="text-xl font-semibold mb-4" style={{ color: '#FFF' }}>Basic details</h2>
              <div className="space-y-4">
                <Input label="Title *" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Dataset title" />
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Short description</label>
                  <textarea value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} rows={2} className="input w-full" placeholder="Short description" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Full description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="input w-full" placeholder="Description датасета" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Source</label>
                  <select value={source} onChange={(e) => setSource(e.target.value)} className="input w-full">
                    <option value="user">Userский</option>
                    <option value="acme-exchange">Acme Exchange</option>
                    <option value="external">External</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Size</label>
                  <select value={size} onChange={(e) => setSize(e.target.value)} className="input w-full">
                    <option value="small">Small</option>
                    <option value="medium">Medium</option>
                    <option value="large">Large</option>
                    <option value="very-large">Very large</option>
                  </select>
                </div>
                <Input label="Author" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Author датасета" />
                <AdminTagEditor tags={tags} onChange={setTags} label="Tags датасета" dark placeholder="+ add tag" />
              </div>
            </div>

            <div className="p-6 rounded-xl border-l-4" style={DARK_CARD as React.CSSProperties}>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#FFF' }}>
                <FileText className="w-5 h-5" style={{ color: '#A855F7' }} />
                Dataset file
              </h2>
              <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{ALLOWED_FORMATS_EDIT}</p>

              {downloadUrl && !newFile && (
                <div className="mb-4 p-3 rounded-lg flex items-center justify-between gap-2" style={{ backgroundColor: 'rgba(34, 197, 94, 0.1)', border: '1px solid rgba(34, 197, 94, 0.3)' }}>
                  <span className="text-sm truncate flex-1" style={{ color: 'rgba(255, 255, 255, 0.9)' }}>Current file: {downloadUrl}</span>
                  <a href={downloadUrl.startsWith('http') ? downloadUrl : `${typeof window !== 'undefined' ? window.location.origin : ''}${downloadUrl}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-1 text-sm" style={{ color: '#A855F7' }}>
                    <ExternalLink className="w-4 h-4" /> Open
                  </a>
                </div>
              )}

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Upload new file (replaces current)</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.json,.parquet,.xlsx,.xls,.sql,.txt,.zip,.gz"
                    onChange={handleFileChange}
                    className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-medium file:cursor-pointer"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  />
                  {newFile && (
                    <div className="mt-2 flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                      <Upload className="w-4 h-4 flex-shrink-0" style={{ color: '#A855F7' }} />
                      <span className="text-sm truncate flex-1" style={{ color: '#FFF' }}>{newFile.name}</span>
                      <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{(newFile.size / 1024).toFixed(1)} KB</span>
                      <button type="button" onClick={clearNewFile} className="p-1 rounded hover:bg-white/10" aria-label="Remove file">
                        <X className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>or оставить/указать ссылку</div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>File URL</label>
                  <Input
                    value={downloadUrl}
                    onChange={(e) => { setDownloadUrl(e.target.value); if (newFile) clearNewFile(); }}
                    placeholder="https://... or /datasets/..."
                    disabled={!!newFile}
                  />
                  {newFile && <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Uploaded file will be used</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link href="/admin/bug-bounty?section=tools">
                <Button type="button" variant="secondary" className="flex items-center gap-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                  Cancel
                </Button>
              </Link>
              <button type="submit" disabled={saving} className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium disabled:opacity-50" style={GRADIENT_BTN}>
                <Save className="w-4 h-4" />
                {saving ? 'Saving...' : 'Save'}
              </button>
            </div>
          </form>
        </div>
      </section>
    </BugBountyAdminShell>
  )
}
