"use client"

import type React from "react"
import { useState, useEffect } from "react"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader } from "@/components/ui/card"
import { Label } from "@/components/ui/label"
import { MessageCircle, Reply, User, Send, Loader2, AlertCircle, RefreshCw } from "lucide-react"
import { formatDate } from "@/lib/utils"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface Comment {
  id: string
  author: {
    name: string
    email?: string
    avatar?: string
  }
  content: string
  date: string
  status?: string
  approved?: boolean
  replies: Comment[]
  parentId?: string
}

interface CommentSystemProps {
  postSlug: string
  initialComments?: any[] // WordPress comments from getPostBySlug
}

const CommentSystem = ({ postSlug, initialComments = [] }: CommentSystemProps) => {
  // Transform WordPress comments to our format
  const transformWordPressComments = (wpComments: any[]): Comment[] => {
    if (!wpComments || !Array.isArray(wpComments)) return []

    const commentMap = new Map()
    const rootComments: Comment[] = []

    // First pass: create all comments
    wpComments.forEach((wpComment) => {
      const comment: Comment = {
        id: wpComment.id || wpComment.databaseId?.toString() || Math.random().toString(),
        author: {
          name: wpComment.author?.node?.name || wpComment.author?.name || "Anonymous",
          email: wpComment.author?.node?.email || wpComment.author?.email,
          avatar:
            wpComment.author?.node?.avatar?.url ||
            wpComment.author?.avatar?.url ||
            `/placeholder.svg?height=40&width=40&text=${(wpComment.author?.node?.name || wpComment.author?.name || "A").charAt(0).toUpperCase()}`,
        },
        content: wpComment.content || "",
        date: wpComment.date || wpComment.dateGmt || new Date().toISOString(),
        status: wpComment.status || "APPROVED",
        approved: wpComment.approved !== false,
        replies: [],
        parentId: wpComment.parent?.node?.id || wpComment.parent?.id || wpComment.parentId,
      }
      commentMap.set(comment.id, comment)
    })

    // Second pass: organize into hierarchy
    commentMap.forEach((comment) => {
      if (comment.parentId && commentMap.has(comment.parentId)) {
        // This is a reply
        const parent = commentMap.get(comment.parentId)
        parent.replies.push(comment)
      } else {
        // This is a root comment
        rootComments.push(comment)
      }
    })

    // Sort comments by date (newest first for root, oldest first for replies)
    rootComments.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    rootComments.forEach((comment) => {
      comment.replies.sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime())
    })

    return rootComments
  }

  const [comments, setComments] = useState<Comment[]>(() => transformWordPressComments(initialComments))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [newComment, setNewComment] = useState({
    name: "",
    email: "",
    content: "",
  })
  const [replyingTo, setReplyingTo] = useState<string | null>(null)
  const [replyContent, setReplyContent] = useState("")
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submitError, setSubmitError] = useState<string | null>(null)
  const [submitSuccess, setSubmitSuccess] = useState<string | null>(null)

  // Removed effect that resets comments from initialComments to prevent comments disappearing on input

  const refreshComments = async () => {
    try {
      setLoading(true)
      setError(null)

      console.log("Refreshing comments for:", postSlug)

      const response = await fetch(`/api/comments?postSlug=${encodeURIComponent(postSlug)}`)
      const data = await response.json()

      console.log("API response:", data)

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: Failed to fetch comments`)
      }

      const transformedComments = transformWordPressComments(data.comments || [])
      setComments(transformedComments)
    } catch (err) {
      console.error("Error refreshing comments:", err)
      setError(err instanceof Error ? err.message : "Failed to refresh comments")
    } finally {
      setLoading(false)
    }
  }

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newComment.content.trim() || !newComment.name.trim() || !newComment.email.trim()) return

    setIsSubmitting(true)
    setSubmitError(null)
    setSubmitSuccess(null)

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postSlug,
          author: newComment.name,
          email: newComment.email,
          content: newComment.content,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit comment")
      }

      // Transform the new comment and add to list
      const newCommentData: Comment = {
        id: data.comment.id || Date.now().toString(),
        author: {
          name: newComment.name,
          email: newComment.email,
          avatar: `/placeholder.svg?height=40&width=40&text=${newComment.name.charAt(0).toUpperCase()}`,
        },
        content: newComment.content,
        date: new Date().toISOString(),
        status: data.comment.status || "HOLD",
        approved: data.comment.approved || data.comment.status === "APPROVED",
        replies: [],
      }

      // Only add to UI if comment is approved, otherwise show moderation message
      if (newCommentData.approved) {
        setComments((prev) => [newCommentData, ...prev])
        setSubmitSuccess("Your comment has been posted successfully!")
      } else {
        // Prepend the pending comment to the existing list, but keep the old approved comments
        setComments((prev) => [newCommentData, ...prev])
        setSubmitSuccess("Your comment has been submitted and is awaiting moderation.")
      }

      setNewComment({ name: "", email: "", content: "" })

      // Clear success message after 5 seconds
      setTimeout(() => setSubmitSuccess(null), 5000)
    } catch (err) {
      console.error("Error submitting comment:", err)
      setSubmitError(err instanceof Error ? err.message : "Failed to submit comment")
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleSubmitReply = async (parentId: string) => {
    if (!replyContent.trim()) return

    setIsSubmitting(true)
    setSubmitError(null)

    try {
      const response = await fetch("/api/comments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          postSlug,
          author: "Anonymous User", // In real app, get from auth
          email: "user@example.com", // In real app, get from auth
          content: replyContent,
          parentId,
        }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to submit reply")
      }

      const newReply: Comment = {
        id: data.comment.id || Date.now().toString(),
        author: {
          name: "Anonymous User",
          email: "user@example.com",
          avatar: "/placeholder.svg?height=40&width=40&text=AU",
        },
        content: replyContent,
        date: new Date().toISOString(),
        status: data.comment.status || "HOLD",
        approved: data.comment.approved || data.comment.status === "APPROVED",
        replies: [],
        parentId,
      }

      // Only add to UI if reply is approved
      if (newReply.approved) {
        setComments((prev) =>
          prev.map((comment) =>
            comment.id === parentId ? { ...comment, replies: [...comment.replies, newReply] } : comment,
          ),
        )
        setSubmitSuccess("Your reply has been posted successfully!")
      } else {
        setSubmitSuccess("Your reply has been submitted and is awaiting moderation.")
      }

      setReplyContent("")
      setReplyingTo(null)

      // Clear success message after 5 seconds
      setTimeout(() => setSubmitSuccess(null), 5000)
    } catch (err) {
      console.error("Error submitting reply:", err)
      setSubmitError(err instanceof Error ? err.message : "Failed to submit reply")
    } finally {
      setIsSubmitting(false)
    }
  }

  const CommentItem = ({
    comment,
    isReply = false,
    parentId,
  }: { comment: Comment; isReply?: boolean; parentId?: string }) => (
    <FadeIn>
      <div className={`${isReply ? "ml-8 mt-4" : "mb-6"}`}>
        <Card className="bg-gray-800/50 border-gray-700">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <Avatar className="h-10 w-10">
                <AvatarImage src={comment.author.avatar || "/placeholder.svg"} alt={comment.author.name} />
                <AvatarFallback className="bg-purple-600 text-white">
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>

              <div className="flex-1 space-y-2">
                <div className="flex items-center gap-2">
                  <h4 className="font-medium text-white">{comment.author.name}</h4>
                  <span className="text-sm text-gray-400">{formatDate(comment.date)}</span>
                  {!comment.approved && comment.status !== "APPROVED" && (
                    <span className="text-xs bg-yellow-600/20 text-yellow-400 px-2 py-1 rounded">
                      Awaiting Moderation
                    </span>
                  )}
                </div>

                <div
                  className="text-gray-300 leading-relaxed prose prose-sm dark:prose-invert max-w-none"
                  dangerouslySetInnerHTML={{ __html: comment.content }}
                />

                {/*
                

                     <div className="flex items-center gap-4 pt-2">
                  {!isReply && (
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setReplyingTo(replyingTo === comment.id ? null : comment.id)}
                      className="text-gray-400 hover:text-purple-400 hover:bg-purple-400/10"
                    >
                      <Reply className="h-4 w-4 mr-1" />
                      Reply
                    </Button>
                  )}
                </div>
                
                */}

           

                {/* Reply Form */}
                {replyingTo === comment.id && (
                  <FadeIn className="mt-4 p-4 bg-gray-700/30 rounded-lg border border-gray-600">
                    <div className="space-y-3">
                      <Textarea
                        placeholder="Write your reply..."
                        value={replyContent}
                        onChange={(e) => setReplyContent(e.target.value)}
                        className="bg-gray-800 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500"
                        rows={3}
                      />
                      <div className="flex gap-2">
                        <Button
                          onClick={() => handleSubmitReply(comment.id)}
                          disabled={!replyContent.trim() || isSubmitting}
                          size="sm"
                          className="bg-purple-600 hover:bg-purple-700"
                        >
                          {isSubmitting ? (
                            <Loader2 className="h-4 w-4 mr-1 animate-spin" />
                          ) : (
                            <Send className="h-4 w-4 mr-1" />
                          )}
                          {isSubmitting ? "Posting..." : "Post Reply"}
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => {
                            setReplyingTo(null)
                            setReplyContent("")
                          }}
                          className="text-gray-400 hover:text-white"
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  </FadeIn>
                )}
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Replies */}
        {comment.replies.length > 0 && (
          <div className="mt-4">
            {comment.replies.map((reply) => (
              <CommentItem key={reply.id} comment={reply} isReply={true} parentId={comment.id} />
            ))}
          </div>
        )}
      </div>
    </FadeIn>
  )

  return (
    <div className="space-y-8">
      {/* Error Alert */}
      {error && (
        <Alert className="bg-red-900/20 border-red-800 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-2">
              <p>{error}</p>
              <Button
                variant="outline"
                size="sm"
                onClick={refreshComments}
                disabled={loading}
                className="text-red-400 border-red-800 hover:bg-red-900/20"
              >
                {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
                Retry
              </Button>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {/* Submit Error Alert */}
      {submitError && (
        <Alert className="bg-red-900/20 border-red-800 text-red-400">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{submitError}</AlertDescription>
        </Alert>
      )}

      {/* Success Alert */}
      {submitSuccess && (
        <Alert className="bg-green-900/20 border-green-800 text-green-400">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{submitSuccess}</AlertDescription>
        </Alert>
      )}

      {/* Comment Form */}
      <FadeIn>
        <Card className="bg-gray-800 border-gray-700">
          <CardHeader>
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Leave a Comment
            </h3>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmitComment} className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="name" className="text-gray-300">
                    Name *
                  </Label>
                  <Input
                    id="name"
                    type="text"
                    placeholder="Your name"
                    value={newComment.name}
                    onChange={(e) => setNewComment((prev) => ({ ...prev, name: e.target.value }))}
                    required
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="email" className="text-gray-300">
                    Email *
                  </Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="your.email@example.com"
                    value={newComment.email}
                    onChange={(e) => setNewComment((prev) => ({ ...prev, email: e.target.value }))}
                    required
                    className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="comment" className="text-gray-300">
                  Comment *
                </Label>
                <Textarea
                  id="comment"
                  placeholder="Share your thoughts..."
                  value={newComment.content}
                  onChange={(e) => setNewComment((prev) => ({ ...prev, content: e.target.value }))}
                  required
                  rows={4}
                  className="bg-gray-700 border-gray-600 text-white placeholder:text-gray-400 focus:border-purple-500"
                />
              </div>

              <Button
                type="submit"
                disabled={
                  isSubmitting || !newComment.content.trim() || !newComment.name.trim() || !newComment.email.trim()
                }
                className="bg-purple-600 hover:bg-purple-700 text-white"
              >
                {isSubmitting ? <Loader2 className="h-4 w-4 mr-2 animate-spin" /> : <Send className="h-4 w-4 mr-2" />}
                {isSubmitting ? "Posting..." : "Post Comment"}
              </Button>
            </form>
          </CardContent>
        </Card>
      </FadeIn>

      {/* Comments List */}
      <div>
        <FadeIn>
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-semibold text-white flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              Comments ({comments.filter((c) => c.approved).length})
            </h3>
            {/*

                  <Button
              variant="ghost"
              size="sm"
              onClick={refreshComments}
              disabled={loading}
              className="text-gray-400 hover:text-purple-400 hover:bg-purple-400/10"
            >
              {loading ? <Loader2 className="h-4 w-4 mr-1 animate-spin" /> : <RefreshCw className="h-4 w-4 mr-1" />}
              Refresh
            </Button>
            
            */}
      
          </div>
        </FadeIn>

        {comments.filter((c) => c.approved).length === 0 ? (
          <FadeIn>
            <Card className="bg-gray-800/50 border-gray-700">
              <CardContent className="p-8 text-center">
                <MessageCircle className="h-12 w-12 text-gray-500 mx-auto mb-4" />
                <p className="text-gray-400">No comments yet. Be the first to share your thoughts!</p>
              </CardContent>
            </Card>
          </FadeIn>
        ) : (
          <FadeInStagger className="space-y-6">
            {comments.filter((c) => c.approved).map((comment) => (
              <CommentItem key={comment.id} comment={comment} />
            ))}
          </FadeInStagger>
        )}
      </div>
    </div>
  )
}

export default CommentSystem
