'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useBbRootAdmin } from '@/features/bug-bounty-admin/ui/use-bb-root-admin'
import { BugBountyAdminShell } from '@/features/bug-bounty-admin/ui/bug-bounty-admin-shell'
import { adminFetchOpts } from '@/lib/admin-fetch-opts'
import { Button, Input } from '@/shared/ui'
import { AdminTagEditor } from '@/widgets/admin/tag-editor'
import { CourseCategory, CourseLevel, CourseStatus, CourseLanguage } from '@/entities/course/types'
import { ArrowLeft, Save } from 'lucide-react'
import Link from 'next/link'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

const GRADIENT_BTN = { background: 'linear-gradient(305deg, #FEDA3B -2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)', color: '#FFF' }
const DARK_CARD = { backgroundColor: 'rgba(255, 255, 255, 0.03)', borderLeft: '4px solid rgba(168, 85, 247, 0.5)', borderRadius: '12px', padding: '24px' }

const CATEGORIES: CourseCategory[] = ['Trading', 'Finance', 'Programming', 'Data Science', 'Other']
const LEVELS: CourseLevel[] = ['beginner', 'intermediate', 'advanced']
const STATUSES: CourseStatus[] = ['upcoming', 'active', 'completed']
const LANGUAGES: CourseLanguage[] = ['ru', 'en']

export default function NewCoursePage() {
  const ready = useBbRootAdmin()
  const router = useRouter()
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const [title, setTitle] = useState('')
  const [shortDescription, setShortDescription] = useState('')
  const [description, setDescription] = useState('')
  const [category, setCategory] = useState<CourseCategory>('Other')
  const [level, setLevel] = useState<CourseLevel>('intermediate')
  const [statusVal, setStatusVal] = useState<CourseStatus>('active')
  const [language, setLanguage] = useState<CourseLanguage>('en')
  const [duration, setDuration] = useState('')
  const [lessonsCount, setLessonsCount] = useState<number | ''>('')
  const [studentsCount, setStudentsCount] = useState(0)
  const [rating, setRating] = useState<number | ''>('')
  const [tags, setTags] = useState<string[]>([])
  const [startDate, setStartDate] = useState('')
  const [author, setAuthor] = useState('Collab')
  const [imageUrl, setImageUrl] = useState('')
  const [price, setPrice] = useState<number | ''>('')
  const [isFree, setIsFree] = useState(true)
  const [enrollmentUrl, setEnrollmentUrl] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/admin/courses', {
        ...adminFetchOpts,
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title || 'Новый course',
          shortDescription: shortDescription || description?.slice(0, 150) || '',
          description,
          category,
          level,
          status: statusVal,
          language,
          duration: duration || undefined,
          lessonsCount: lessonsCount === '' ? undefined : Number(lessonsCount),
          studentsCount: Number(studentsCount) || 0,
          rating: rating === '' ? undefined : Number(rating),
          tags,
          startDate: startDate || undefined,
          author: author || 'Collab',
          imageUrl: imageUrl || undefined,
          price: price === '' ? undefined : Number(price),
          isFree,
          enrollmentUrl: enrollmentUrl || undefined,
        }),
      })
      if (!res.ok) {
        const data = await res.json().catch(() => ({}))
        throw new Error(data.error || 'Creation error courseа')
      }
      router.push('/admin/bug-bounty?section=tools')
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Creation error courseа')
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
    <BugBountyAdminShell title="Новый course">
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
                Back to tools
              </Button>
            </Link>
            <h1
              className={`${interTight.className} text-3xl md:text-4xl letter-spacing-hero-title`}
              style={{ color: '#FFF', fontFamily: 'Inter Tight, sans-serif', fontWeight: 400, lineHeight: '1.15' }}
            >
              Add course
            </h1>
            <p className="mt-2 text-lg" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Заполните данные нового courseа</p>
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
                <Input label="Title *" value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Название courseа" />
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Short description</label>
                  <textarea value={shortDescription} onChange={(e) => setShortDescription(e.target.value)} rows={2} className="input w-full" placeholder="Short description" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Full description</label>
                  <textarea value={description} onChange={(e) => setDescription(e.target.value)} rows={4} className="input w-full" placeholder="Description courseа" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Category</label>
                  <select value={category} onChange={(e) => setCategory(e.target.value as CourseCategory)} className="input w-full">
                    {CATEGORIES.map((c) => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Level</label>
                  <select value={level} onChange={(e) => setLevel(e.target.value as CourseLevel)} className="input w-full">
                    {LEVELS.map((l) => (
                      <option key={l} value={l}>{l}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Status</label>
                  <select value={statusVal} onChange={(e) => setStatusVal(e.target.value as CourseStatus)} className="input w-full">
                    {STATUSES.map((s) => (
                      <option key={s} value={s}>{s === 'active' ? 'Active' : s === 'upcoming' ? 'Coming soon' : 'Completed'}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Язык</label>
                  <select value={language} onChange={(e) => setLanguage(e.target.value as CourseLanguage)} className="input w-full">
                    {LANGUAGES.map((lang) => (
                      <option key={lang} value={lang}>{lang === 'ru' ? 'Russian' : 'English'}</option>
                    ))}
                  </select>
                </div>
                <Input label="Duration (e.g. 8 weeks)" value={duration} onChange={(e) => setDuration(e.target.value)} placeholder="8 weeks" />
                <Input label="Количество lessonов" type="number" value={lessonsCount === '' ? '' : lessonsCount} onChange={(e) => setLessonsCount(e.target.value === '' ? '' : Number(e.target.value))} placeholder="13" />
                <Input label="Number of students" type="number" value={studentsCount} onChange={(e) => setStudentsCount(Number(e.target.value) || 0)} placeholder="0" />
                <Input label="Rating (0–5)" type="number" step="0.1" value={rating === '' ? '' : rating} onChange={(e) => setRating(e.target.value === '' ? '' : Number(e.target.value))} placeholder="4.8" />
                <AdminTagEditor tags={tags} onChange={setTags} label="Tags courseа" dark placeholder="+ add tag" />
                <Input label="Start date (YYYY-MM-DD)" value={startDate} onChange={(e) => setStartDate(e.target.value)} placeholder="2024-01-15" />
                <Input label="Author" value={author} onChange={(e) => setAuthor(e.target.value)} placeholder="Collab" />
                <Input label="Image URL" value={imageUrl} onChange={(e) => setImageUrl(e.target.value)} placeholder="/competitions/finam-challenge.webp" />
                <div className="flex items-center gap-2">
                  <input type="checkbox" id="isFree" checked={isFree} onChange={(e) => setIsFree(e.target.checked)} className="rounded" />
                  <label htmlFor="isFree" className="text-sm" style={{ color: 'rgba(255, 255, 255, 0.72)' }}>Бесплатный course</label>
                </div>
                <Input label="Price (USD)" type="number" value={price === '' ? '' : price} onChange={(e) => setPrice(e.target.value === '' ? '' : Number(e.target.value))} placeholder="0" />
                <Input label="URL записи на course" value={enrollmentUrl} onChange={(e) => setEnrollmentUrl(e.target.value)} placeholder="https://..." />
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
                {saving ? 'Creating...' : 'Создать course'}
              </button>
            </div>
          </form>
    </BugBountyAdminShell>
  )
}
