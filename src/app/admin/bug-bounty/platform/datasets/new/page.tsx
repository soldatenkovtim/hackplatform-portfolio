'use client'

import { useState, useEffect, useRef } from 'react'
import { useRouter } from 'next/navigation'
import { useBbRootAdmin } from '@/features/bug-bounty-admin/ui/use-bb-root-admin'
import { BugBountyAdminShell } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-shell'
import { adminFetchOpts } from '@/lib/admin-fetch-opts'
import { Button, Input } from '@/shared/ui'
import { AdminTagEditor } from '@/widgets/admin/tag-editor'
import { ArrowLeft, Save, Upload, FileText, X } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const GRADIENT_BTN = { background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)', color: '#FFF' }
const DARK_CARD = { backgroundColor: 'rgba(255, 255, 255, 0.03)', borderLeft: '4px solid rgba(168, 85, 247, 0.5)', borderRadius: '12px', padding: '24px' }

const ALLOWED_FORMATS = 'CSV, JSON, Parquet, Excel (.xlsx, .xls), SQL, TXT, ZIP, GZ. Макс. 100 МБ.'

export default function NewDatasetPage() {
  const ready = useBbRootAdmin()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [source, setSource] = useState('user')
  const [size, setSize] = useState('medium')
  const [downloadUrl, setDownloadUrl] = useState('')
  const [author, setAuthor] = useState('')
  const [tags, setTags] = useState<string[]>([])
  const [file, setFile] = useState<File | null>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]
    if (f) {
      setFile(f)
      setDownloadUrl('') // сбрасываем URL, если загружаем файл
    }
  }

  const removeFile = () => {
    setFile(null)
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      let finalUrl = downloadUrl.trim()
      if (file) {
        const formData = new FormData()
        formData.append('file', file)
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
        finalUrl = url.startsWith('http') ? url : `${window.location.origin}${url}`
      }

      const res = await fetch('/api/admin/datasets', {
        ...adminFetchOpts,
        method: 'POST',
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
        throw new Error(data.error || 'Creation error датасета')
      }
      router.push('/admin/bug-bounty?section=tools')
    } catch (err: any) {
      setError(err.message || 'Creation error датасета')
    } finally {
      setSaving(false)
    }
  }

  if (!ready) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center bg-zinc-950 text-sm text-zinc-500">
        Checking session…
      </div>
    )
  }

  return (
    <BugBountyAdminShell title="New dataset">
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
            <h1 className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`} style={{ color: '#FFF', fontFamily: 'Inter Tight, sans-serif', fontWeight: 400, lineHeight: '1.15' }}>
              New dataset
            </h1>
            <p className="mt-2 text-lg" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>
              Fill in the details and attach a file or provide a dataset link
            </p>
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
                <AdminTagEditor
                  tags={tags}
                  onChange={setTags}
                  label="Tags датасета"
                  dark
                  placeholder="+ add tag"
                />
              </div>
            </div>

            <div className="p-6 rounded-xl border-l-4" style={DARK_CARD as React.CSSProperties}>
              <h2 className="text-xl font-semibold mb-4 flex items-center gap-2" style={{ color: '#FFF' }}>
                <FileText className="w-5 h-5" style={{ color: '#A855F7' }} />
                Dataset file
              </h2>
              <p className="text-sm mb-4" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{ALLOWED_FORMATS}</p>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Upload file</label>
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept=".csv,.json,.parquet,.xlsx,.xls,.sql,.txt,.zip,.gz"
                    onChange={handleFileChange}
                    className="block w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:font-medium file:cursor-pointer"
                    style={{ color: 'rgba(255, 255, 255, 0.72)' }}
                  />
                  {file && (
                    <div className="mt-2 flex items-center gap-2 p-3 rounded-lg" style={{ backgroundColor: 'rgba(168, 85, 247, 0.15)', border: '1px solid rgba(168, 85, 247, 0.3)' }}>
                      <Upload className="w-4 h-4 flex-shrink-0" style={{ color: '#A855F7' }} />
                      <span className="text-sm truncate flex-1" style={{ color: '#FFF' }}>{file.name}</span>
                      <span className="text-xs" style={{ color: 'rgba(255, 255, 255, 0.6)' }}>{(file.size / 1024).toFixed(1)} KB</span>
                      <button type="button" onClick={removeFile} className="p-1 rounded hover:bg-white/10" aria-label="Delete file">
                        <X className="w-4 h-4" style={{ color: 'rgba(255, 255, 255, 0.8)' }} />
                      </button>
                    </div>
                  )}
                </div>
                <div className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>or</div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>File link (URL)</label>
                  <Input
                    value={downloadUrl}
                    onChange={(e) => { setDownloadUrl(e.target.value); setFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; }}
                    placeholder="https://example.com/data.csv"
                    disabled={!!file}
                  />
                  {file && <p className="text-xs mt-1" style={{ color: 'rgba(255, 255, 255, 0.5)' }}>Link disabled — upload file selected</p>}
                </div>
              </div>
            </div>

            <div className="flex justify-end gap-3">
              <Link href="/admin/bug-bounty?section=tools">
                <Button type="button" variant="secondary" className="flex items-center gap-2" style={{ backgroundColor: 'rgba(255, 255, 255, 0.1)', color: '#FFF', border: '1px solid rgba(255, 255, 255, 0.2)' }}>
                  Cancel
                </Button>
              </Link>
              <button type="submit" disabled={saving || (!file && !downloadUrl.trim())} className="flex items-center gap-2 px-6 py-3 rounded-lg font-medium disabled:opacity-50 disabled:cursor-not-allowed" style={GRADIENT_BTN}>
                <Save className="w-4 h-4" />
                {saving ? 'Creating...' : 'Create dataset'}
              </button>
            </div>
          </form>
    </BugBountyAdminShell>
  )
}
