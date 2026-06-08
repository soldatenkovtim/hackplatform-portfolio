'use client'

import { BlogPost, Comment } from '../types'
import { Card } from '@/shared/ui'
import { Calendar, Clock, User, MessageCircle } from 'lucide-react'
import Link from 'next/link'
import { formatDate } from '@/shared/lib/utils'
import { PostReactions } from './post-reactions'
import { PostVotes } from './post-votes'
import { useComments } from '../hooks/use-comments'

interface BlogPostCardProps {
  post: BlogPost
}

// Подсчитываем общее количество комментариев (включая ответы)
const getTotalCommentsCount = (commentsList: Comment[]): number => {
  let count = commentsList.length
  commentsList.forEach((comment) => {
    if (comment.replies && comment.replies.length > 0) {
      count += getTotalCommentsCount(comment.replies)
    }
  })
  return count
}

export function BlogPostCard({ post }: BlogPostCardProps) {
  const { comments } = useComments(post.id)
  const totalCommentsCount = post.commentsCount ?? getTotalCommentsCount(comments)

  return (
    <Card className="h-full flex flex-col">
      <Link href={`/blog/${post.id}`}>
        {post.imageUrl && (
          <div className="w-full h-48 mb-4 rounded-lg overflow-hidden bg-gray-200">
            <img
              src={post.imageUrl}
              alt={post.title}
              className="w-full h-full object-cover"
            />
          </div>
        )}
        
        <div className="flex-1 flex flex-col">
          <div className="mb-3">
            <span className="badge badge-primary text-xs">{post.category}</span>
          </div>
          
          <h3 className="font-semibold text-xl text-gray-900 mb-2 line-clamp-2">
            {post.title}
          </h3>
          
          <p className="text-gray-600 text-sm mb-4 line-clamp-3 flex-1">
            {post.excerpt}
          </p>
          
          <div className="flex items-center gap-4 text-xs text-gray-500 mt-auto pt-4 border-t border-gray-200">
            <div className="flex items-center gap-1">
              <User className="w-4 h-4" />
              <span>{post.author.name}</span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              <span>{formatDate(post.publishedAt)}</span>
            </div>
            {post.readTime && (
              <div className="flex items-center gap-1">
                <Clock className="w-4 h-4" />
                <span>{post.readTime} мин</span>
              </div>
            )}
          </div>
          
          {post.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mt-3">
              {post.tags.slice(0, 3).map((tag) => (
                <span
                  key={tag}
                  className="text-xs px-2 py-1 bg-primary/10 text-primary rounded-full font-medium"
                >
                  #{tag}
                </span>
              ))}
            </div>
          )}
        </div>
      </Link>

      {/* Голосование, комментарии и реакции (в стиле Reddit) */}
      <div className="mt-4 pt-4 border-t border-gray-200 flex items-center gap-3">
        {/* 1. Голосование (сначала) - апвоуты/даунвоуты */}
        <PostVotes
          postId={post.id}
          initialUpvotes={post.upvotes}
          initialDownvotes={post.downvotes}
          compact
        />
        
        {/* 2. Комментарии (вторые) - иконка с облачком и количеством */}
        <Link 
          href={`/blog/${post.id}#comments`}
          onClick={(e) => e.stopPropagation()}
          className="flex items-center gap-1.5 px-2 py-1.5 rounded hover:bg-gray-100 transition-colors text-gray-600 hover:text-gray-900 group"
        >
          <MessageCircle className="w-4 h-4 group-hover:text-primary transition-colors" />
          <span className="text-sm font-medium">{totalCommentsCount}</span>
        </Link>
        
        {/* 3. Реакции (последние) - иконка реакции */}
        <div className="ml-auto">
          <PostReactions
            postId={post.id}
            initialReactions={post.reactions}
            compact
          />
        </div>
      </div>
    </Card>
  )
}
