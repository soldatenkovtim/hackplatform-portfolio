'use client'

import { useState, useEffect, useMemo, useRef } from 'react'
import { useParams, useRouter } from 'next/navigation'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { ChevronLeft, ChevronDown, ArrowUp, ArrowDown, MessageSquare, Share2, MoreHorizontal, Send, Pencil, Trash2, Paperclip, X } from 'lucide-react'
import { CompetitionDiscussion } from '@/entities/competition/ui/create-discussion-modal'

interface DiscussionReply {
  id: string
  discussionId: string
  content: string
  author: string
  authorId?: string
  authorAvatar?: string
  createdAt: string
  editedAt?: string
  isDeleted?: boolean
  upvotes: number
  downvotes: number
  replyTo?: {
    id: string
    author: string
  }
  replies?: DiscussionReply[]
  imageUrl?: string
}

type SortOption = 'best' | 'new' | 'old'

export default function CompetitionDiscussionPage() {
  const params = useParams()
  const router = useRouter()
  const { data: session } = useSession()
  
  const competitionId = params?.id as string
  const discussionId = params?.discussionId as string
  
  const [discussion, setDiscussion] = useState<CompetitionDiscussion | null>(null)
  const [replies, setReplies] = useState<DiscussionReply[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [newReply, setNewReply] = useState('')
  const [sortBy, setSortBy] = useState<SortOption>('best')
  const [isSortOpen, setIsSortOpen] = useState(false)
  const [replyingTo, setReplyingTo] = useState<{ id: string; author: string } | null>(null)
  const [userVotes, setUserVotes] = useState<Record<string, 'up' | 'down'>>({})
  const [openMenuId, setOpenMenuId] = useState<string | null>(null)
  const [editingReply, setEditingReply] = useState<{ id: string; content: string } | null>(null)
  const [expandedReplies, setExpandedReplies] = useState<Set<string>>(new Set())
  const [isEditingQuestion, setIsEditingQuestion] = useState(false)
  const [editedQuestionContent, setEditedQuestionContent] = useState('')
  const [attachedImage, setAttachedImage] = useState<string | null>(null)
  const [copiedReplyId, setCopiedReplyId] = useState<string | null>(null)
  const inputRef = useRef<HTMLInputElement>(null)
  const fileInputRef = useRef<HTMLInputElement>(null)
  const sortRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (!competitionId || !discussionId) return
    
    const storageKey = `competition_discussions_${competitionId}`
    const stored = localStorage.getItem(storageKey)
    
    if (stored) {
      try {
        const discussions: CompetitionDiscussion[] = JSON.parse(stored)
        const found = discussions.find(d => d.id === discussionId)
        if (found) {
          setDiscussion(found)
        }
      } catch (e) {
        console.error('Error parsing discussions:', e)
      }
    }
    
    const repliesKey = `discussion_replies_${discussionId}`
    const storedReplies = localStorage.getItem(repliesKey)
    let parsedReplies: DiscussionReply[] = []
    if (storedReplies) {
      try {
        parsedReplies = JSON.parse(storedReplies)
        setReplies(parsedReplies)
      } catch (e) {
        console.error('Error parsing replies:', e)
      }
    }
    
    // Синхронизируем счётчик ответов с реальным количеством (не удалённых)
    const actualReplyCount = parsedReplies.filter(r => !r.isDeleted).length
    if (stored) {
      try {
        const discussions: CompetitionDiscussion[] = JSON.parse(stored)
        const index = discussions.findIndex(d => d.id === discussionId)
        if (index !== -1 && discussions[index].replies !== actualReplyCount) {
          discussions[index].replies = actualReplyCount
          localStorage.setItem(storageKey, JSON.stringify(discussions))
        }
      } catch (e) {
        console.error('Error syncing reply count:', e)
      }
    }
    
    const votesKey = `discussion_votes_${discussionId}`
    const storedVotes = localStorage.getItem(votesKey)
    if (storedVotes) {
      try {
        setUserVotes(JSON.parse(storedVotes))
      } catch (e) {
        console.error('Error parsing votes:', e)
      }
    }
    
    setIsLoading(false)
  }, [competitionId, discussionId])

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (sortRef.current && !sortRef.current.contains(event.target as Node)) {
        setIsSortOpen(false)
      }
      if (openMenuId && !(event.target as Element).closest('[data-menu-container]')) {
        setOpenMenuId(null)
      }
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [openMenuId])

  const formatRelativeTime = (dateString: string): string => {
    const date = new Date(dateString)
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffSeconds = Math.floor(diffMs / 1000)
    const diffMinutes = Math.floor(diffSeconds / 60)
    const diffHours = Math.floor(diffMinutes / 60)
    const diffDays = Math.floor(diffHours / 24)
    
    if (diffSeconds < 60) return 'Just now'
    if (diffMinutes < 60) return `${diffMinutes} minutes назад`
    if (diffHours < 24) return `${diffHours} hourа назад`
    if (diffDays < 7) return `${diffDays} days ago`
    return date.toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })
  }

  const sortedReplies = useMemo(() => {
    const sortFn = (a: DiscussionReply, b: DiscussionReply) => {
      switch (sortBy) {
        case 'best':
          return (b.upvotes - b.downvotes) - (a.upvotes - a.downvotes)
        case 'new':
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        case 'old':
          return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
        default:
          return 0
      }
    }
    
    // Разделяем на корневые комментарии и ответы
    const rootReplies = replies.filter(r => !r.replyTo).sort(sortFn)
    const nestedReplies = replies.filter(r => r.replyTo)
    
    // Группируем ответы по родительскому комментарию
    const repliesByParent: Record<string, DiscussionReply[]> = {}
    nestedReplies.forEach(reply => {
      const parentId = reply.replyTo!.id
      if (!repliesByParent[parentId]) {
        repliesByParent[parentId] = []
      }
      repliesByParent[parentId].push(reply)
    })
    
    // Сортируем ответы внутри каждой группы
    Object.keys(repliesByParent).forEach(parentId => {
      repliesByParent[parentId].sort(sortFn)
    })
    
    return { rootReplies, repliesByParent }
  }, [replies, sortBy])

  const toggleExpandReplies = (parentId: string) => {
    setExpandedReplies(prev => {
      const newSet = new Set(prev)
      if (newSet.has(parentId)) {
        newSet.delete(parentId)
      } else {
        newSet.add(parentId)
      }
      return newSet
    })
  }

  const getVisibleReplies = (parentId: string, allReplies: DiscussionReply[]) => {
    const isExpanded = expandedReplies.has(parentId)
    if (isExpanded || allReplies.length <= 3) {
      return allReplies
    }
    return allReplies.slice(0, 3)
  }

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    
    if (!file.type.startsWith('image/')) {
      alert('Можно прикреплять только изображения')
      return
    }
    
    if (file.size > 5 * 1024 * 1024) {
      alert('Size файла не должен превышать 5 МБ')
      return
    }
    
    const reader = new FileReader()
    reader.onload = (event) => {
      setAttachedImage(event.target?.result as string)
    }
    reader.readAsDataURL(file)
    
    if (fileInputRef.current) {
      fileInputRef.current.value = ''
    }
  }

  const handleSubmitReply = () => {
    if ((!newReply.trim() && !attachedImage) || !session?.user) return
    
    const reply: DiscussionReply = {
      id: `reply-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
      discussionId,
      content: newReply.trim(),
      author: session.user.name || session.user.email || 'Анонимный пользователь',
      authorId: (session.user as any)?.id || session.user.email,
      authorAvatar: session.user.image || undefined,
      createdAt: new Date().toISOString(),
      upvotes: 0,
      downvotes: 0,
      replyTo: replyingTo || undefined,
      imageUrl: attachedImage || undefined,
    }
    
    const updatedReplies = [...replies, reply]
    setReplies(updatedReplies)
    
    const repliesKey = `discussion_replies_${discussionId}`
    localStorage.setItem(repliesKey, JSON.stringify(updatedReplies))
    
    if (discussion) {
      const storageKey = `competition_discussions_${competitionId}`
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        const discussions: CompetitionDiscussion[] = JSON.parse(stored)
        const index = discussions.findIndex(d => d.id === discussionId)
        if (index !== -1) {
          const actualCount = updatedReplies.filter(r => !r.isDeleted).length
          discussions[index].replies = actualCount
          localStorage.setItem(storageKey, JSON.stringify(discussions))
          setDiscussion({ ...discussion, replies: actualCount })
        }
      }
    }
    
    setNewReply('')
    setReplyingTo(null)
    setAttachedImage(null)
  }

  const handleVote = (replyId: string, voteType: 'up' | 'down') => {
    const currentVote = userVotes[replyId]
    
    setReplies(prev => prev.map(reply => {
      if (reply.id !== replyId) return reply
      
      let newUpvotes = reply.upvotes
      let newDownvotes = reply.downvotes
      
      if (currentVote === voteType) {
        if (voteType === 'up') newUpvotes--
        else newDownvotes--
      } else {
        if (currentVote === 'up') newUpvotes--
        else if (currentVote === 'down') newDownvotes--
        
        if (voteType === 'up') newUpvotes++
        else newDownvotes++
      }
      
      return { ...reply, upvotes: newUpvotes, downvotes: newDownvotes }
    }))
    
    const newVotes = { ...userVotes }
    if (currentVote === voteType) {
      delete newVotes[replyId]
    } else {
      newVotes[replyId] = voteType
    }
    setUserVotes(newVotes)
    
    const votesKey = `discussion_votes_${discussionId}`
    localStorage.setItem(votesKey, JSON.stringify(newVotes))
    
    const repliesKey = `discussion_replies_${discussionId}`
    const updatedReplies = replies.map(reply => {
      if (reply.id !== replyId) return reply
      
      let newUpvotes = reply.upvotes
      let newDownvotes = reply.downvotes
      
      if (currentVote === voteType) {
        if (voteType === 'up') newUpvotes--
        else newDownvotes--
      } else {
        if (currentVote === 'up') newUpvotes--
        else if (currentVote === 'down') newDownvotes--
        
        if (voteType === 'up') newUpvotes++
        else newDownvotes++
      }
      
      return { ...reply, upvotes: newUpvotes, downvotes: newDownvotes }
    })
    localStorage.setItem(repliesKey, JSON.stringify(updatedReplies))
  }

  const handleReplyClick = (reply: DiscussionReply) => {
    setReplyingTo({ id: reply.id, author: reply.author })
    inputRef.current?.focus()
  }

  const handleDeleteReply = (replyId: string) => {
    const updatedReplies = replies.map(r => 
      r.id === replyId ? { ...r, isDeleted: true, content: '' } : r
    )
    setReplies(updatedReplies)
    
    const repliesKey = `discussion_replies_${discussionId}`
    localStorage.setItem(repliesKey, JSON.stringify(updatedReplies))
    
    // Обновляем счётчик ответов в обсуждении
    if (discussion) {
      const storageKey = `competition_discussions_${competitionId}`
      const stored = localStorage.getItem(storageKey)
      if (stored) {
        try {
          const discussions: CompetitionDiscussion[] = JSON.parse(stored)
          const index = discussions.findIndex(d => d.id === discussionId)
          if (index !== -1) {
            const actualCount = updatedReplies.filter(r => !r.isDeleted).length
            discussions[index].replies = actualCount
            localStorage.setItem(storageKey, JSON.stringify(discussions))
            setDiscussion({ ...discussion, replies: actualCount })
          }
        } catch (e) {
          console.error('Error updating reply count:', e)
        }
      }
    }
    
    setOpenMenuId(null)
  }

  const handleEditReply = (replyId: string) => {
    const reply = replies.find(r => r.id === replyId)
    if (reply) {
      setEditingReply({ id: replyId, content: reply.content })
    }
    setOpenMenuId(null)
  }

  const handleSaveEdit = () => {
    if (!editingReply || !editingReply.content.trim()) return
    
    const updatedReplies = replies.map(r => 
      r.id === editingReply.id 
        ? { ...r, content: editingReply.content.trim(), editedAt: new Date().toISOString() } 
        : r
    )
    setReplies(updatedReplies)
    
    const repliesKey = `discussion_replies_${discussionId}`
    localStorage.setItem(repliesKey, JSON.stringify(updatedReplies))
    
    setEditingReply(null)
  }

  const handleCancelEdit = () => {
    setEditingReply(null)
  }

  const isOwnReply = (reply: DiscussionReply) => {
    if (!session?.user) return false
    const userId = (session.user as any)?.id || session.user.email
    return reply.authorId === userId
  }

  const isOwnDiscussion = () => {
    if (!session?.user || !discussion) return false
    const userId = (session.user as any)?.id || session.user.email
    return discussion.authorId === userId
  }

  const handleEditQuestion = () => {
    if (discussion) {
      setEditedQuestionContent(discussion.content)
      setIsEditingQuestion(true)
    }
  }

  const handleSaveQuestion = () => {
    if (!editedQuestionContent.trim() || !discussion) return
    
    const updatedDiscussion = {
      ...discussion,
      content: editedQuestionContent.trim(),
    }
    
    const storageKey = `competition_discussions_${competitionId}`
    const stored = localStorage.getItem(storageKey)
    if (stored) {
      const discussions: CompetitionDiscussion[] = JSON.parse(stored)
      const index = discussions.findIndex(d => d.id === discussionId)
      if (index !== -1) {
        discussions[index] = updatedDiscussion
        localStorage.setItem(storageKey, JSON.stringify(discussions))
      }
    }
    
    setDiscussion(updatedDiscussion)
    setIsEditingQuestion(false)
    setEditedQuestionContent('')
  }

  const handleCancelEditQuestion = () => {
    setIsEditingQuestion(false)
    setEditedQuestionContent('')
  }

  const renderReplyCard = (reply: DiscussionReply, isNested: boolean) => (
    <div
      key={reply.id}
      style={{
        backgroundColor: '#151519',
        borderRadius: '8px',
        padding: '20px',
        marginLeft: isNested ? '100px' : '0',
        marginTop: isNested ? '16px' : '0',
      }}
    >
      <div className="flex gap-4">
        {/* Avatar */}
        <Link
          href={`/id/${encodeURIComponent(reply.authorId || reply.author)}`}
          className="transition-opacity hover:opacity-80"
          style={{
            width: '84px',
            height: '84px',
            borderRadius: '12px',
            flexShrink: 0,
            overflow: 'hidden',
            display: 'block',
          }}
        >
          {reply.authorAvatar ? (
            <img 
              src={reply.authorAvatar} 
              alt=""
              style={{
                width: '100%',
                height: '100%',
                objectFit: 'cover',
              }}
            />
          ) : (
            <div
              style={{
                width: '100%',
                height: '100%',
                background: 'linear-gradient(135deg, #8b5cf6 0%, #d946ef 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontFamily: 'Inter, sans-serif',
                fontSize: '32px',
                fontWeight: 600,
                color: '#FFF',
              }}
            >
              {reply.author.charAt(0).toUpperCase()}
            </div>
          )}
        </Link>
        
        {/* Content */}
        <div className="flex flex-col gap-2 flex-1">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-5">
              <Link
                href={`/id/${encodeURIComponent(reply.authorId || reply.author)}`}
                className="transition-opacity hover:opacity-80"
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '18px',
                  fontWeight: 500,
                  color: '#FFF',
                  letterSpacing: '-0.216px',
                  lineHeight: '24px',
                  textDecoration: 'none',
                }}
              >
                {reply.author}
              </Link>
              {reply.replyTo && (
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 400,
                    color: 'rgba(255, 255, 255, 0.56)',
                    letterSpacing: '-0.056px',
                    lineHeight: '20px',
                  }}
                >
                  Replyил пользователю {reply.replyTo.author}
                </span>
              )}
            </div>
            <span
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '14px',
                fontWeight: 400,
                color: '#848484',
                letterSpacing: '-0.056px',
                lineHeight: '20px',
              }}
              title={reply.editedAt ? `Изменено ${formatRelativeTime(reply.editedAt)}` : undefined}
            >
              {formatRelativeTime(reply.createdAt)}{reply.editedAt && ' (изменено)'}
            </span>
          </div>
          
          {editingReply?.id === reply.id ? (
            <div className="flex flex-col gap-2.5 items-end">
              <div
                style={{
                  width: '100%',
                  backgroundColor: 'rgba(79, 79, 89, 0.26)',
                  borderRadius: '8px',
                  padding: '16px',
                }}
              >
                <input
                  type="text"
                  value={editingReply.content}
                  onChange={(e) => setEditingReply({ ...editingReply, content: e.target.value })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSaveEdit()
                    if (e.key === 'Escape') handleCancelEdit()
                  }}
                  autoFocus
                  style={{
                    width: '100%',
                    backgroundColor: 'transparent',
                    border: 'none',
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    fontWeight: 400,
                    color: '#FFF',
                    letterSpacing: '-0.128px',
                    lineHeight: '24px',
                    outline: 'none',
                  }}
                />
              </div>
              <div className="flex items-center gap-4">
                <button
                  onClick={handleCancelEdit}
                  className="transition-opacity hover:opacity-70"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 400,
                    color: 'rgba(255, 255, 255, 0.72)',
                    letterSpacing: '-0.056px',
                    lineHeight: '20px',
                  }}
                >
                  Close
                </button>
                <button
                  onClick={handleSaveEdit}
                  disabled={!editingReply.content.trim()}
                  className="transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: '#25252a',
                    borderRadius: '8px',
                    padding: '10px 16px',
                    border: 'none',
                    cursor: editingReply.content.trim() ? 'pointer' : 'not-allowed',
                    opacity: editingReply.content.trim() ? 1 : 0.5,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.056px',
                      lineHeight: '20px',
                    }}
                  >
                    Save
                  </span>
                </button>
              </div>
            </div>
          ) : reply.isDeleted ? (
            <p
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '16px',
                fontWeight: 400,
                color: 'rgba(255, 255, 255, 0.4)',
                fontStyle: 'italic',
                letterSpacing: '-0.128px',
                lineHeight: '24px',
                margin: 0,
              }}
            >
              Author удалил свой комментарий
            </p>
          ) : (
            <>
              {reply.content && (
                <p
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    fontWeight: 400,
                    color: '#FFF',
                    letterSpacing: '-0.128px',
                    lineHeight: '24px',
                    margin: 0,
                  }}
                >
                  {reply.content}
                </p>
              )}
              {reply.imageUrl && (
                <img 
                  src={reply.imageUrl} 
                  alt="Прикреплённое изображение" 
                  style={{
                    maxWidth: '400px',
                    maxHeight: '300px',
                    borderRadius: '8px',
                    objectFit: 'cover',
                    marginTop: reply.content ? '12px' : 0,
                  }}
                />
              )}
            </>
          )}
          
          {/* Actions - скрываем для удалённых комментариев и при редактировании */}
          {!reply.isDeleted && editingReply?.id !== reply.id && (
          <div className="flex items-center gap-8 mt-2">
            {/* Votes */}
            <div className="flex items-center gap-2.5">
              <button
                onClick={() => handleVote(reply.id, 'up')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowUp 
                  size={24} 
                  color={userVotes[reply.id] === 'up' ? '#10b981' : '#FFF'}
                />
              </button>
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 400,
                  color: '#FFF',
                  letterSpacing: '-0.17px',
                  lineHeight: '24px',
                  minWidth: '20px',
                  textAlign: 'center',
                }}
              >
                {reply.upvotes - reply.downvotes}
              </span>
              <button
                onClick={() => handleVote(reply.id, 'down')}
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <ArrowDown 
                  size={24} 
                  color={userVotes[reply.id] === 'down' ? '#ef4444' : '#FFF'}
                />
              </button>
            </div>
            
            {/* Reply */}
            <button
              onClick={() => handleReplyClick(reply)}
              className="flex items-center gap-1.5 transition-opacity hover:opacity-70"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
            >
              <MessageSquare size={24} color="#FFF" />
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 400,
                  color: '#FFF',
                  letterSpacing: '-0.17px',
                  lineHeight: '24px',
                }}
              >
                Replyить
              </span>
            </button>
            
            {/* Share */}
            <button
              className="flex items-center gap-1.5 transition-opacity hover:opacity-70"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                padding: 0,
              }}
              onClick={() => {
                navigator.clipboard.writeText(window.location.href)
                setCopiedReplyId(reply.id)
                setTimeout(() => setCopiedReplyId(null), 2000)
              }}
            >
              <Share2 size={24} color="#FFF" />
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '17px',
                  fontWeight: 400,
                  letterSpacing: '-0.17px',
                  lineHeight: '24px',
                  ...(copiedReplyId === reply.id ? {
                    background: 'linear-gradient(90deg, #FEDA3B 0%, #EF5541 50%, #801FDB 100%)',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    backgroundClip: 'text',
                  } : {
                    color: '#FFF',
                  }),
                }}
              >
                {copiedReplyId === reply.id ? 'Скопировано!' : 'Поделиться'}
              </span>
            </button>
            
            {/* More */}
            <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }} data-menu-container>
              <button
                onClick={() => setOpenMenuId(openMenuId === reply.id ? null : reply.id)}
                className="transition-opacity hover:opacity-70 flex items-center justify-center"
                style={{
                  background: 'transparent',
                  border: 'none',
                  cursor: 'pointer',
                  padding: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <MoreHorizontal size={24} color="#FFF" />
              </button>
              
              {openMenuId === reply.id && (
                <div
                  style={{
                    position: 'absolute',
                    top: '100%',
                    right: 0,
                    marginTop: '8px',
                    backgroundColor: '#1f1f23',
                    border: '1px solid rgba(255, 255, 255, 0.1)',
                    borderRadius: '8px',
                    overflow: 'hidden',
                    zIndex: 50,
                    minWidth: '160px',
                    boxShadow: '0 8px 24px rgba(0, 0, 0, 0.4)',
                  }}
                >
                  {isOwnReply(reply) && (
                    <>
                      <button
                        onClick={() => handleEditReply(reply.id)}
                        className="flex items-center gap-3 w-full transition-colors hover:bg-white/5"
                        style={{
                          padding: '12px 16px',
                          backgroundColor: 'transparent',
                          border: 'none',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          color: '#FFF',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <Pencil size={18} color="#FFF" />
                        Edit
                      </button>
                      <button
                        onClick={() => handleDeleteReply(reply.id)}
                        className="flex items-center gap-3 w-full transition-colors hover:bg-white/5"
                        style={{
                          padding: '12px 16px',
                          backgroundColor: 'transparent',
                          border: 'none',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          color: '#ef4444',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        <Trash2 size={18} color="#ef4444" />
                        Delete
                      </button>
                    </>
                  )}
                  {!isOwnReply(reply) && (
                    <div
                      style={{
                        padding: '12px 16px',
                        fontFamily: 'Inter, sans-serif',
                        fontSize: '14px',
                        color: 'rgba(255, 255, 255, 0.5)',
                      }}
                    >
                      Нет доступных действий
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
          )}
        </div>
      </div>
    </div>
  )

  if (isLoading) {
    return (
      <div 
        className="min-h-screen flex items-center justify-center"
        style={{ backgroundColor: '#000' }}
      >
        <p style={{ color: 'rgba(255, 255, 255, 0.6)', fontFamily: 'Inter, sans-serif' }}>
          Loading...
        </p>
      </div>
    )
  }

  if (!discussion) {
    return (
      <div 
        className="min-h-screen flex flex-col items-center justify-center gap-6"
        style={{ backgroundColor: '#000' }}
      >
        <p style={{ color: '#FFF', fontFamily: 'Inter, sans-serif', fontSize: '20px' }}>
          Discussion не найдено
        </p>
        <Link 
          href={`/competitions/${competitionId}`}
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            padding: '16px 24px',
            backgroundColor: '#151519',
            borderRadius: '8px',
            color: '#FFF',
            fontFamily: 'Inter, sans-serif',
            fontSize: '17px',
            fontWeight: 600,
            textDecoration: 'none',
          }}
        >
          <ChevronLeft size={24} />
          Back
        </Link>
      </div>
    )
  }

  return (
    <div
      className="min-h-screen"
      style={{
        backgroundColor: '#000',
        paddingTop: '150px',
        paddingBottom: '100px',
        paddingLeft: '155px',
        paddingRight: '155px',
      }}
    >
      <div className="flex flex-col gap-10 max-w-[1130px] mx-auto">
        {/* Header */}
        <div className="flex items-center relative">
          <Link
            href={`/competitions/${competitionId}`}
            className="flex items-center gap-2 transition-opacity hover:opacity-70"
            style={{
              backgroundColor: '#151519',
              borderRadius: '8px',
              padding: '16px 24px',
              color: '#FFF',
              fontFamily: 'Inter, sans-serif',
              fontSize: '17px',
              fontWeight: 600,
              letterSpacing: '-0.204px',
              lineHeight: '24px',
              textDecoration: 'none',
              position: 'absolute',
              left: 0,
              zIndex: 1,
            }}
          >
            <ChevronLeft size={24} />
            Back
          </Link>
          <h1
            style={{
              width: '100%',
              fontFamily: '"Inter Tight", sans-serif',
              fontSize: '52px',
              fontWeight: 400,
              color: '#FFF',
              letterSpacing: '-1.04px',
              lineHeight: '56px',
              textAlign: 'center',
              margin: 0,
            }}
          >
            Обсуждения
          </h1>
        </div>

        {/* Discussion Card */}
        <div
          style={{
            backgroundColor: '#151519',
            borderRadius: '8px',
            padding: '20px 24px 26px 24px',
          }}
        >
          <div className="flex flex-col gap-2.5">
            {/* Title Row with Edit Button */}
            <div className="flex items-start justify-between">
              <h2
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
              </h2>
              {isOwnDiscussion() && (
                <button
                  onClick={isEditingQuestion ? handleCancelEditQuestion : handleEditQuestion}
                  className="transition-opacity hover:opacity-70"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '16px',
                    fontWeight: 400,
                    color: 'rgba(255, 255, 255, 0.72)',
                    letterSpacing: '-0.128px',
                    lineHeight: '24px',
                    flexShrink: 0,
                  }}
                >
                  {isEditingQuestion ? 'Close' : 'Изменить'}
                </button>
              )}
            </div>
            
            {/* Content - Normal or Edit Mode */}
            {isEditingQuestion ? (
              <div className="flex flex-col gap-2.5 items-end">
                <div
                  style={{
                    width: '100%',
                    backgroundColor: 'rgba(79, 79, 89, 0.26)',
                    borderRadius: '8px',
                    padding: '16px',
                  }}
                >
                  <input
                    type="text"
                    value={editedQuestionContent}
                    onChange={(e) => setEditedQuestionContent(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter') handleSaveQuestion()
                      if (e.key === 'Escape') handleCancelEditQuestion()
                    }}
                    autoFocus
                    style={{
                      width: '100%',
                      backgroundColor: 'transparent',
                      border: 'none',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '20px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.28px',
                      lineHeight: '24px',
                      outline: 'none',
                    }}
                  />
                </div>
                <button
                  onClick={handleSaveQuestion}
                  disabled={!editedQuestionContent.trim()}
                  className="transition-opacity hover:opacity-90"
                  style={{
                    backgroundColor: '#25252a',
                    borderRadius: '8px',
                    padding: '10px 16px',
                    border: 'none',
                    cursor: editedQuestionContent.trim() ? 'pointer' : 'not-allowed',
                    opacity: editedQuestionContent.trim() ? 1 : 0.5,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '14px',
                      fontWeight: 500,
                      color: '#FFF',
                      letterSpacing: '-0.056px',
                      lineHeight: '20px',
                    }}
                  >
                    Save
                  </span>
                </button>
              </div>
            ) : (
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '20px',
                  fontWeight: 500,
                  color: 'rgba(255, 255, 255, 0.56)',
                  letterSpacing: '-0.28px',
                  lineHeight: '24px',
                  margin: 0,
                }}
              >
                {discussion.content}
              </p>
            )}
            
            <Link
              href={`/id/${encodeURIComponent(discussion.authorId || discussion.author)}`}
              className="transition-opacity hover:opacity-80"
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '18px',
                fontWeight: 500,
                color: 'rgba(255, 255, 255, 0.72)',
                letterSpacing: '-0.216px',
                lineHeight: '24px',
                margin: 0,
                textDecoration: 'none',
              }}
            >
              {discussion.author}
            </Link>
            
            <div className="flex items-center gap-5">
              <div className="flex items-center gap-2.5">
                <Link
                  href={`/id/${encodeURIComponent(discussion.authorId || discussion.author)}`}
                  className="transition-opacity hover:opacity-80"
                  style={{ display: 'block', flexShrink: 0 }}
                >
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
                </Link>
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
                  {replies.length} {replies.length === 1 ? 'Reply' : replies.length < 5 ? 'Replyа' : 'Replyов'}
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
        </div>

        {/* Replies Section */}
        <div className="flex flex-col gap-5">
          {/* Header */}
          <div className="flex flex-col gap-4">
            <h2
              style={{
                fontFamily: 'Inter, sans-serif',
                fontSize: '40px',
                fontWeight: 500,
                color: '#FFF',
                letterSpacing: '-0.8px',
                lineHeight: '48px',
                margin: 0,
              }}
            >
              Replyы
            </h2>
            <div className="flex items-center gap-3">
              <span
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '16px',
                  fontWeight: 400,
                  color: '#FFF',
                  letterSpacing: '-0.128px',
                  lineHeight: '24px',
                }}
              >
                Sort комментариев по:
              </span>
              <div ref={sortRef} style={{ position: 'relative' }}>
                <button
                  onClick={() => setIsSortOpen(!isSortOpen)}
                  className="flex items-center gap-2"
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: 0,
                  }}
                >
                  <span
                    style={{
                      fontFamily: 'Inter, sans-serif',
                      fontSize: '16px',
                      fontWeight: 600,
                      color: '#FFF',
                      letterSpacing: '-0.128px',
                      lineHeight: '24px',
                    }}
                  >
                    {sortBy === 'best' ? 'Лучшим' : sortBy === 'new' ? 'Новым' : 'Старым'}
                  </span>
                  <ChevronDown 
                    size={12} 
                    color="rgba(255, 255, 255, 0.5)"
                    style={{
                      transform: isSortOpen ? 'rotate(180deg)' : 'rotate(0deg)',
                      transition: 'transform 0.2s',
                    }}
                  />
                </button>
                
                {isSortOpen && (
                  <div
                    style={{
                      position: 'absolute',
                      top: '100%',
                      left: 0,
                      marginTop: '4px',
                      backgroundColor: '#1f1f23',
                      border: '1px solid rgba(255, 255, 255, 0.1)',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      zIndex: 50,
                      minWidth: '120px',
                    }}
                  >
                    {(['best', 'new', 'old'] as SortOption[]).map((option) => (
                      <button
                        key={option}
                        onClick={() => {
                          setSortBy(option)
                          setIsSortOpen(false)
                        }}
                        style={{
                          width: '100%',
                          padding: '10px 16px',
                          backgroundColor: sortBy === option ? 'rgba(255, 255, 255, 0.08)' : 'transparent',
                          border: 'none',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '14px',
                          color: '#FFF',
                          textAlign: 'left',
                          cursor: 'pointer',
                        }}
                      >
                        {option === 'best' ? 'Лучшим' : option === 'new' ? 'Новым' : 'Старым'}
                      </button>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Replies List */}
          {replies.length === 0 ? (
            <div
              style={{
                backgroundColor: '#151519',
                borderRadius: '8px',
                padding: '40px',
                textAlign: 'center',
              }}
            >
              <p
                style={{
                  fontFamily: 'Inter, sans-serif',
                  fontSize: '16px',
                  fontWeight: 400,
                  color: 'rgba(255, 255, 255, 0.56)',
                  margin: 0,
                }}
              >
                Пока нет ответов. Будьте первым!
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-4">
              {sortedReplies.rootReplies.map((reply) => {
                const nestedReplies = sortedReplies.repliesByParent[reply.id] || []
                const visibleNested = getVisibleReplies(reply.id, nestedReplies)
                const hasMoreReplies = nestedReplies.length > 3 && !expandedReplies.has(reply.id)
                const hiddenCount = nestedReplies.length - 3
                
                return (
                  <div key={reply.id}>
                    {/* Root Reply */}
                    {renderReplyCard(reply, false)}
                    
                    {/* Nested Replies */}
                    {visibleNested.map((nestedReply) => renderReplyCard(nestedReply, true))}
                    
                    {/* Show More Button */}
                    {hasMoreReplies && (
                      <button
                        onClick={() => toggleExpandReplies(reply.id)}
                        className="transition-opacity hover:opacity-70"
                        style={{
                          marginLeft: '100px',
                          marginTop: '16px',
                          padding: '12px 20px',
                          backgroundColor: 'rgba(79, 79, 89, 0.26)',
                          border: 'none',
                          borderRadius: '8px',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '15px',
                          fontWeight: 500,
                          color: '#a78bfa',
                          cursor: 'pointer',
                        }}
                      >
                        Show more {hiddenCount} {hiddenCount === 1 ? 'ответ' : hiddenCount < 5 ? 'ответа' : 'ответов'}
                      </button>
                    )}
                    
                    {/* Collapse Button when expanded */}
                    {nestedReplies.length > 3 && expandedReplies.has(reply.id) && (
                      <button
                        onClick={() => toggleExpandReplies(reply.id)}
                        className="transition-opacity hover:opacity-70"
                        style={{
                          marginLeft: '100px',
                          marginTop: '16px',
                          padding: '12px 20px',
                          backgroundColor: 'rgba(79, 79, 89, 0.26)',
                          border: 'none',
                          borderRadius: '8px',
                          fontFamily: 'Inter, sans-serif',
                          fontSize: '15px',
                          fontWeight: 500,
                          color: '#a78bfa',
                          cursor: 'pointer',
                        }}
                      >
                        Скрыть ответы
                      </button>
                    )}
                  </div>
                )
              })}
            </div>
          )}
        </div>

        {/* Input Section */}
        <div className="flex items-center gap-5">
          <div
            className="flex-1 flex items-center"
            style={{
              backgroundColor: 'rgba(79, 79, 89, 0.26)',
              borderRadius: '8px',
              padding: '8px 12px 8px 16px',
            }}
          >
            {replyingTo && (
              <div className="flex items-center gap-2 mr-3">
                <span
                  style={{
                    fontFamily: 'Inter, sans-serif',
                    fontSize: '14px',
                    fontWeight: 400,
                    color: '#a78bfa',
                  }}
                >
                  @{replyingTo.author}
                </span>
                <button
                  onClick={() => setReplyingTo(null)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    cursor: 'pointer',
                    padding: '2px',
                    color: 'rgba(255, 255, 255, 0.5)',
                    fontSize: '14px',
                  }}
                >
                  ×
                </button>
              </div>
            )}
            <input
              ref={inputRef}
              type="text"
              value={newReply}
              onChange={(e) => setNewReply(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault()
                  handleSubmitReply()
                }
              }}
              placeholder="Вступить в беседу"
              style={{
                flex: 1,
                backgroundColor: 'transparent',
                border: 'none',
                fontFamily: 'Inter, sans-serif',
                fontSize: '16px',
                fontWeight: 400,
                color: '#FFF',
                letterSpacing: '-0.128px',
                lineHeight: '24px',
                padding: '8px 0',
                outline: 'none',
              }}
            />
          </div>
          
          {/* Hidden file input */}
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileSelect}
            style={{ display: 'none' }}
          />
          
          {/* Attach file button */}
          <button
            onClick={() => fileInputRef.current?.click()}
            className="flex items-center justify-center transition-opacity hover:opacity-80"
            style={{
              width: '58px',
              height: '56px',
              backgroundColor: 'rgba(79, 79, 89, 0.26)',
              borderRadius: '14px',
              border: 'none',
              cursor: 'pointer',
            }}
          >
            <Paperclip size={24} color="#FFF" style={{ opacity: 0.7 }} />
          </button>
          
          {/* Send button */}
          <button
            onClick={handleSubmitReply}
            disabled={(!newReply.trim() && !attachedImage) || !session?.user}
            className="flex items-center justify-center transition-opacity hover:opacity-80"
            style={{
              width: '58px',
              height: '56px',
              backgroundColor: 'rgba(79, 79, 89, 0.26)',
              borderRadius: '14px',
              border: 'none',
              cursor: (newReply.trim() || attachedImage) && session?.user ? 'pointer' : 'not-allowed',
              opacity: (newReply.trim() || attachedImage) && session?.user ? 1 : 0.5,
            }}
          >
            <Send size={24} color="#FFF" style={{ opacity: 0.7 }} />
          </button>
        </div>
        
        {/* Attached image preview */}
        {attachedImage && (
          <div className="relative inline-block mt-3">
            <img 
              src={attachedImage} 
              alt="Прикреплённое изображение" 
              style={{
                maxWidth: '300px',
                maxHeight: '200px',
                borderRadius: '8px',
                objectFit: 'cover',
              }}
            />
            <button
              onClick={() => setAttachedImage(null)}
              className="absolute -top-2 -right-2 flex items-center justify-center transition-opacity hover:opacity-80"
              style={{
                width: '24px',
                height: '24px',
                backgroundColor: 'rgba(0, 0, 0, 0.7)',
                borderRadius: '50%',
                border: 'none',
                cursor: 'pointer',
              }}
            >
              <X size={14} color="#FFF" />
            </button>
          </div>
        )}
      </div>
    </div>
  )
}
