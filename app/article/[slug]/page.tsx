import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { formatDate } from "@/lib/utils"
import { getPostBySlug, getAllPostSlugs, getUserData } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Clock, MessageCircle } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import BlogAuthor from "@/components/blog-author"
import ShareSection from "@/components/ShareSection"
import CommentSystem from "@/components/comment-system"

export async function generateStaticParams() {
  const posts = await getAllPostSlugs()
  return posts.map((post) => ({ slug: post.slug }))
}

export async function generateMetadata({ params }) {
  const post = await getPostBySlug(params.slug)

  if (!post) {
    return {
      title: "Not Found",
      description: "The page you are looking for does not exist.",
    }
  }

  return {
    title: `${post.title} | ShipsEngine`,
    description: post.excerpt.replace(/<[^>]*>/g, ""),
    openGraph: {
      title: post.title,
      description: post.excerpt.replace(/<[^>]*>/g, ""),
      images: post.featuredImage?.node.sourceUrl ? [post.featuredImage.node.sourceUrl] : [],
    },
  }
}

export default async function BlogPost({ params }) {
  const post = await getPostBySlug(params.slug)
  const userData = await getUserData()

  if (!post) {
    notFound()
  }

  const wordCount = post.content.replace(/<[^>]*>/g, "").split(/\s+/).length
  const readTime = Math.max(1, Math.ceil(wordCount / 200))
  const secureContent = post.content.replace(/http:\/\//g, "https://")

  // Extract comments from post data
  const comments = post.comments?.nodes || post.comments || []

  return (
    <div className="min-h-screen bg-gray-900">
      {/* Hero Section */}
      <section
        className="py-12 relative overflow-hidden"
        style={{
          backgroundImage: `url(${post.featuredImage?.node.sourceUrl || userData?.contentPlaceholderImage?.node?.sourceUrl || "/placeholder.svg?height=600&width=1200"})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
          backgroundRepeat: "no-repeat",
        }}
      >
        {/* Add overlay for better text readability */}
        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/80 via-pink-600/80 to-red-500/80"></div>

        <div className="container px-4 md:px-6 relative z-10">
          <div className="max-w-4xl mx-auto">
            <FadeIn>
              <Button
                variant="ghost"
                asChild
                className="mb-8 text-white/80 hover:text-white hover:bg-white/10 rounded-full"
              >
                <Link href="/article" className="flex items-center gap-2">
                  <ArrowLeft className="h-4 w-4" />
                  Back to all articles
                </Link>
              </Button>
            </FadeIn>

            <FadeInStagger className="space-y-6" faster>
              <FadeIn>
                {post.categories.edges.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {post.categories.edges.map(({ node }) => (
                      <span
                        key={node.id}
                        className="inline-flex items-center rounded-full bg-white/20 px-3 py-1 text-sm font-medium text-white backdrop-blur-sm"
                      >
                        {node.name}
                      </span>
                    ))}
                  </div>
                )}
              </FadeIn>

              <FadeIn>
                <h1 className="text-3xl font-bold tracking-tight text-white sm:text-4xl md:text-5xl">{post.title}</h1>
              </FadeIn>

              <FadeIn>
                <div className="flex flex-wrap items-center gap-6 text-sm text-white/80">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4" />
                    <time dateTime={post.date}>{formatDate(post.date)}</time>
                  </div>
                  <div className="flex items-center gap-2">
                    <Clock className="h-4 w-4" />
                    <span>{readTime} min read</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MessageCircle className="h-4 w-4" />
                    <span>{post.commentCount || comments.length || 0} comments</span>
                  </div>
                </div>
              </FadeIn>

              <BlogAuthor author={post.author} />
            </FadeInStagger>
          </div>
        </div>
      </section>

      {/* Content Section */}
      <section className="py-16">
        <div className="container px-4 md:px-6">
          <div className="max-w-4xl mx-auto">
            {post.featuredImage?.node.sourceUrl && (
              <FadeIn className="mb-12">
                <div className="overflow-hidden rounded-2xl border border-gray-800 bg-gray-800">
                  <Image
                    src={
                      post.featuredImage.node.sourceUrl ||
                      userData?.contentPlaceholderImage?.node?.sourceUrl ||
                      "/placeholder.svg?height=630&width=1200" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg" ||
                      "/placeholder.svg"
                    }
                    alt={post.featuredImage.node.altText || post.title}
                    width={1200}
                    height={630}
                    className="w-full object-cover"
                    priority
                  />
                  {post.featuredImage.node.caption && (
                    <div
                      className="p-4 text-center text-sm text-gray-400"
                      dangerouslySetInnerHTML={{ __html: post.featuredImage.node.caption }}
                    />
                  )}
                </div>
              </FadeIn>
            )}

            <FadeIn>
              <div className="bg-gray-800 rounded-2xl p-8 md:p-12">
                <div
                  className="prose prose-lg max-w-none dark:prose-invert 
                    prose-headings:font-bold prose-headings:tracking-tight prose-headings:text-white 
                    prose-p:text-gray-300 prose-p:leading-relaxed
                    prose-a:text-purple-400 prose-a:no-underline hover:prose-a:text-purple-300
                    prose-img:rounded-xl prose-img:border prose-img:border-gray-700
                    prose-strong:text-white prose-code:text-purple-300 prose-code:bg-gray-700 prose-code:px-1 prose-code:rounded
                    prose-pre:bg-gray-900 prose-pre:border prose-pre:border-gray-700 prose-pre:rounded-xl
                    prose-blockquote:border-l-purple-500 prose-blockquote:bg-gray-700/50 prose-blockquote:rounded-r-lg prose-blockquote:py-2
                    prose-ul:text-gray-300 prose-ol:text-gray-300 prose-li:text-gray-300"
                  dangerouslySetInnerHTML={{ __html: secureContent }}
                />
              </div>
            </FadeIn>

            {/* Share Section */}
            <FadeIn className="mt-12">
              <ShareSection title={post.title} />
            </FadeIn>

            {/* Comment Section - Only show if comments are enabled */}
            {post.commentStatus === "open" && (
              <FadeIn className="mt-16">
                <CommentSystem postSlug={params.slug} initialComments={comments} />
              </FadeIn>
            )}
          </div>
        </div>
      </section>
    </div>
  )
}
