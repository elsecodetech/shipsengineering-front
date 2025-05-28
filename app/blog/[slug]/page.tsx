import Image from "next/image"
import Link from "next/link"
import { notFound } from "next/navigation"
import { formatDate } from "@/lib/utils"
import { getPostBySlug, getAllPostSlugs } from "@/lib/api"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Button } from "@/components/ui/button"
import { ArrowLeft, Calendar, Clock, User } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"

export async function generateStaticParams() {
  const posts = await getAllPostSlugs()

  return posts.map((post) => ({
    slug: post.slug,
  }))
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

  if (!post) {
    notFound()
  }

  // Estimate read time (rough calculation: 200 words per minute)
  const wordCount = post.content.replace(/<[^>]*>/g, "").split(/\s+/).length
  const readTime = Math.max(1, Math.ceil(wordCount / 200))

  return (
    <article className="container mx-auto px-4 py-16 md:px-6 md:py-24">
      <div className="mx-auto max-w-3xl">
        <FadeIn>
          <Button variant="ghost" asChild className="mb-8 rounded-full">
            <Link href="/blog" className="flex items-center gap-2">
              <ArrowLeft className="h-4 w-4" />
              Back to all articles
            </Link>
          </Button>
        </FadeIn>

        <FadeInStagger className="mb-10 space-y-6" faster>
          <FadeIn>
            {post.categories.edges.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {post.categories.edges.map(({ node }) => (
                  <span
                    key={node.id}
                    className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-1 text-xs font-medium text-sky-800 dark:bg-sky-900/30 dark:text-sky-300"
                  >
                    {node.name}
                  </span>
                ))}
              </div>
            )}
          </FadeIn>

          <FadeIn>
            <h1 className="text-3xl font-bold tracking-tight sm:text-4xl md:text-5xl">{post.title}</h1>
          </FadeIn>

          <FadeIn>
            <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4" />
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </div>
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4" />
                <span>{readTime} min read</span>
              </div>
            </div>
          </FadeIn>

          <FadeIn>
            <div className="flex items-center gap-3 pt-2">
              <Avatar>
                <AvatarImage src={post.author.node.avatar?.url || "/placeholder.svg"} alt={post.author.node.name} />
                <AvatarFallback>
                  <User className="h-4 w-4" />
                </AvatarFallback>
              </Avatar>
              <div>
                <div className="font-medium">{post.author.node.name}</div>
                <div className="text-sm text-gray-500 dark:text-gray-400">
                  {post.author.node.description || "Marine Engineer"}
                </div>
              </div>
            </div>
          </FadeIn>
        </FadeInStagger>

        {post.featuredImage?.node.sourceUrl && (
          <FadeIn className="mb-10">
            <div className="overflow-hidden rounded-xl">
              <Image
                src={post.featuredImage.node.sourceUrl || "/placeholder.svg"}
                alt={post.featuredImage.node.altText || post.title}
                width={1200}
                height={630}
                className="w-full object-cover"
                priority
              />
              {post.featuredImage.node.caption && (
                <div
                  className="mt-2 text-center text-sm text-gray-500 dark:text-gray-400"
                  dangerouslySetInnerHTML={{ __html: post.featuredImage.node.caption }}
                />
              )}
            </div>
          </FadeIn>
        )}

        <FadeIn>
          <div
            className="prose prose-lg max-w-none dark:prose-invert prose-headings:font-bold prose-headings:tracking-tight prose-a:text-sky-600 prose-img:rounded-xl dark:prose-a:text-sky-400"
            dangerouslySetInnerHTML={{ __html: post.content }}
          />
        </FadeIn>
      </div>
    </article>
  )
}
