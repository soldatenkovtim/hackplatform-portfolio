'use client'

import { useState, useEffect } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { ChevronLeft } from 'lucide-react'
import { CreateDiscussionModal, CompetitionDiscussion } from '@/entities/competition/ui/create-discussion-modal'
import { Inter_Tight } from '@/shared/lib/app-fonts'

const interTight = Inter_Tight({ subsets: ['latin', 'cyrillic'] })

function formatRelativeTime(dateString: string): string {
  const date = new Date(dateString)
  const now = new Date()
  const diffMs = now.getTime() - date.getTime()
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)

  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} min. ago`
  if (diffHours < 24) return `${diffHours} hr. ago`
  if (diffDays < 7) return `${diffDays} days ago`
  
  return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
}

export default function CompetitionDiscussionsPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  const competitionId = params?.id as string
  
  const [discussions, setDiscussions] = useState<CompetitionDiscussion[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [isCreateDiscussionModalOpen, setIsCreateDiscussionModalOpen] = useState(false)

  useEffect(() => {
    if (!competitionId) return
    
    const storageKey = `competition_discussions_${competitionId}`
    const stored = localStorage.getItem(storageKey)
    
    if (stored) {
      try {
        setDiscussions(JSON.parse(stored))
      } catch (e) {
        console.error('Error parsing discussions:', e)
      }
    }
    
    setIsLoading(false)
  }, [competitionId])

  const handleDiscussionCreated = (discussion: CompetitionDiscussion) => {
    const updatedDiscussions = [discussion, ...discussions]
    setDiscussions(updatedDiscussions)
    
    const storageKey = `competition_discussions_${competitionId}`
    localStorage.setItem(storageKey, JSON.stringify(updatedDiscussions))
    
    setIsCreateDiscussionModalOpen(false)
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ backgroundColor: '#000' }}>
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-white"></div>
      </div>
    )
  }

  return (
    <div 
      className="min-h-screen flex flex-col items-center py-[150px] px-[155px]"
      style={{ backgroundColor: '#000' }}
    >
      {/* Header */}
      <div className="flex items-center w-full max-w-[1130px] mb-10">
        <button
          onClick={() => router.back()}
          className="flex items-center gap-2 px-6 py-4 rounded-lg transition-opacity hover:opacity-80"
          style={{ backgroundColor: '#151519' }}
        >
          <ChevronLeft size={24} color="#FFF" />
          <span
            style={{
              fontFamily: 'Inter, sans-serif',
              fontSize: '17px',
              fontWeight: 600,
              color: '#FFF',
              letterSpacing: '-0.204px',
              lineHeight: '24px',
            }}
          >
            Back
          </span>
        </button>
        <h1 
          className={`${interTight.className} flex-1 text-center mr-[132px]`}
          style={{
            color: '#FFF',
            fontSize: '52px',
            fontWeight: 400,
            lineHeight: '56px',
            letterSpacing: '-1.04px',
          }}
        >
          Обсуждения
        </h1>
      </div>

      {/* Discussions Grid */}
      <div className="flex flex-wrap gap-5 w-full max-w-[1130px]">
        {discussions.length === 0 ? (
          <div className="flex flex-col items-center justify-center w-full py-20">
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '20px',
                fontWeight: 500,
                color: 'rgba(255, 255, 255, 0.56)',
                marginBottom: '20px',
              }}
            >
              Обсуждений пока нет
            </p>
            <button
              onClick={() => setIsCreateDiscussionModalOpen(true)}
              className="transition-all hover:opacity-90"
              style={{
                display: 'flex',
                padding: '16px 24px',
                justifyContent: 'center',
                alignItems: 'center',
                background: 'linear-gradient(336deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
                borderRadius: '8px',
                color: '#FFF',
                fontFamily: 'Inter, sans-serif',
                fontSize: '17px',
                fontWeight: 600,
                lineHeight: '24px',
                letterSpacing: '-0.204px',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              Create topic
            </button>
          </div>
        ) : (
          discussions.map((discussion) => (
            <Link
              key={discussion.id}
              href={`/competitions/${competitionId}/discussion/${discussion.id}`}
              className="flex flex-col gap-2.5 cursor-pointer transition-all"
              style={{
                backgroundColor: '#151519',
                borderRadius: '8px',
                padding: '20px 24px 26px 24px',
                minWidth: 'calc(50% - 10px)',
                maxWidth: 'calc(50% - 10px)',
                textDecoration: 'none',
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1a1a1f'
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#151519'
              }}
            >
              <div className="flex items-start justify-between w-full gap-5">
                <div className="flex flex-col gap-2.5" style={{ flex: 1 }}>
                  <h3
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '28px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.504px',
                      lineHeight: '32px',
                      margin: 0,
                    }}
                  >
                    {discussion.title}
                  </h3>
                  <p
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '20px',
                      fontWeight: 500,
                      color: 'rgba(255, 255, 255, 0.56)',
                      letterSpacing: '-0.28px',
                      lineHeight: '24px',
                      margin: 0,
                      display: '-webkit-box',
                      WebkitLineClamp: 2,
                      WebkitBoxOrient: 'vertical',
                      overflow: 'hidden',
                    }}
                  >
                    {discussion.content}
                  </p>
                </div>
                <span
                  style={{
                    backgroundColor: discussion.tag === 'announcement' ? 'rgba(216, 180, 254, 0.1)' : 'rgba(147, 196, 252, 0.1)',
                    color: discussion.tag === 'announcement' ? '#d8b4fe' : '#93c4fc',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '15px',
                    fontWeight: 400,
                    letterSpacing: '-0.09px',
                    lineHeight: '22px',
                    padding: '4px 8px',
                    borderRadius: '8px',
                    flexShrink: 0,
                  }}
                >
                  {discussion.tag === 'announcement' ? 'Announcement' : 'New'}
                </span>
              </div>
              
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '18px',
                  fontWeight: 500,
                  color: 'rgba(255, 255, 255, 0.72)',
                  letterSpacing: '-0.216px',
                  lineHeight: '24px',
                  margin: 0,
                }}
              >
                {discussion.author}
              </p>
              
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-5">
                  <div className="flex items-center gap-2.5">
                    {discussion.authorAvatar ? (
                      <img 
                        src={discussion.authorAvatar} 
                        alt="" 
                        style={{ 
                          width: '24px', 
                          height: '24px', 
                          borderRadius: '4px',
                          objectFit: 'cover',
                        }} 
                      />
                    ) : (
                      <div
                        style={{
                          width: '24px',
                          height: '24px',
                          borderRadius: '4px',
                          background: 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)',
                        }}
                      />
                    )}
                    <img src="/new-icons/person-filled.svg" alt="" style={{ width: '24px', height: '24px', opacity: 0.5 }} />
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '17px',
                        fontWeight: 400,
                        color: '#6f6f7c',
                        letterSpacing: '-0.17px',
                        lineHeight: '24px',
                      }}
                    >
                      {discussion.replies} {discussion.replies === 1 ? 'Reply' : discussion.replies < 5 ? 'Replyа' : 'Replyов'}
                    </span>
                  </div>
                  <div className="flex items-center gap-2.5">
                    <img src="/new-icons/clock-filled.svg" alt="" style={{ width: '24px', height: '24px', opacity: 0.5 }} />
                    <span
                      style={{
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '17px',
                        fontWeight: 400,
                        color: '#6f6f7c',
                        letterSpacing: '-0.17px',
                        lineHeight: '24px',
                      }}
                    >
                      {formatRelativeTime(discussion.createdAt)}
                    </span>
                  </div>
                </div>
              </div>
            </Link>
          ))
        )}
      </div>

      {/* Create Discussion Button */}
      {discussions.length > 0 && (
        <div className="flex justify-start w-full max-w-[1130px] mt-6">
          <button
            onClick={() => setIsCreateDiscussionModalOpen(true)}
            className="transition-all hover:opacity-90"
            style={{
              display: 'flex',
              padding: '16px 24px',
              justifyContent: 'center',
              alignItems: 'center',
              background: 'linear-gradient(336deg, #FEDA3B 2.67%, #EF5541 38.9%, #801FDB 77.17%, #7E2A89 98.46%)',
              borderRadius: '8px',
              color: '#FFF',
              fontFamily: 'Inter, sans-serif',
              fontSize: '17px',
              fontWeight: 600,
              lineHeight: '24px',
              letterSpacing: '-0.204px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            Create topic
          </button>
        </div>
      )}

      {/* Create Discussion Modal */}
      <CreateDiscussionModal
        isOpen={isCreateDiscussionModalOpen}
        competitionId={competitionId}
        onClose={() => setIsCreateDiscussionModalOpen(false)}
        onSuccess={handleDiscussionCreated}
      />
    </div>
  )
}
