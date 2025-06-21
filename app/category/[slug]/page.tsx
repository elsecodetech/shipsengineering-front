import Link from "next/link"
import Image from "next/image"
import { formatDate } from "@/lib/utils"
import { getPostsSimplePagination, getUserData } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"


export const metadata = {
  title: "Blog | ShipsEngine",
  description: "Expert insights and technical knowledge about ship engines from professional marine engineers.",
}

export default async function BlogPage({ searchParams,params }) {
    const {slug} = params

    console.log("Search Params:", slug)
  const page = Number(searchParams?.page) || 1
  const postsPerPage = 9
console.log(searchParams)

  const { posts, total, hasMore } = await getPostsSimplePagination(page, postsPerPage)
const filteredArticles = posts.filter(article =>
  article.categories.edges.some(cat => cat.node.slug === slug)
);
const userData = await getUserData()

  // Calculate total pages based on available data
  const totalPages = Math.ceil(total / postsPerPage)
  const hasNextPage = hasMore || page < totalPages
  const hasPreviousPage = page > 1

  return (
    <div className="container mx-auto px-4 py-16 md:px-6 md:py-24">
      <FadeIn className="mb-12 text-center">
        <h1 className="text-4xl font-bold tracking-tight sm:text-5xl md:text-6xl">{filteredArticles.length > 0 ? filteredArticles[0].categories.edges[0].node.name:"ShipsEngine Blogs"}</h1>
        <p className="mt-4 text-lg text-gray-500 dark:text-gray-400">
            {filteredArticles.length > 0 ? filteredArticles[0].categories.edges[0].node.description:"Expert insights and technical knowledge about ship engines"}
        
        </p>
      </FadeIn>

      {filteredArticles.length > 0 ? (
        <>
          <FadeInStagger key={page} className="grid gap-8 sm:grid-cols-2 lg:grid-cols-3" faster>
            {filteredArticles.map((post) => (
              <FadeIn key={post.slug} className="h-full">
                <Link
                  href={`/article/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-950"
                >
                  <div className="aspect-video w-full overflow-hidden">
                    <Image
                      src={post.featuredImage?.node.sourceUrl || userData.contentPlaceholderImage.node.sourceUrl}
                      alt={post.featuredImage?.node.altText || post.title}
                      width={500}
                      height={300}
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                      {formatDate(post.date)} • {post.author.node.name}
                    </div>
                    <h2 className="mb-2 text-xl font-bold transition-colors duration-300 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                      {post.title}
                    </h2>
                    <div
                      className="mb-4 flex-1 text-gray-500 dark:text-gray-400 line-clamp-3"
                      dangerouslySetInnerHTML={{ __html: post.excerpt }}
                    />
                    <div className="mt-auto flex flex-wrap items-center gap-2">
                      {post.categories.edges.map(({ node }) => (
                        <span
                          key={node.id}
                          className="inline-flex items-center rounded-full bg-sky-100 px-2.5 py-0.5 text-xs font-medium text-sky-800 dark:bg-sky-900/30 dark:text-sky-300"
                        >
                          {node.name}
                        </span>
                      ))}
                    </div>
                  </div>
                </Link>
              </FadeIn>
            ))}
          </FadeInStagger>

          {/* Pagination */}
          {(hasNextPage || hasPreviousPage) && (
            <FadeIn className="mt-16 flex items-center justify-center gap-2">
              <Button
                variant="outline"
                size="icon"
                disabled={!hasPreviousPage}
                asChild={hasPreviousPage}
                className="h-10 w-10 rounded-full"
              >
                {hasPreviousPage ? (
                  <Link href={`/category/${slug}?page=${page - 1}`}>
                    <ChevronLeft className="h-4 w-4" />
                  </Link>
                ) : (
                  <ChevronLeft className="h-4 w-4" />
                )}
              </Button>

              <span className="text-sm">
                Page {page} {totalPages > 0 && `of ${totalPages}`}
              </span>

              <Button
                variant="outline"
                size="icon"
                disabled={!hasNextPage}
                asChild={hasNextPage}
                className="h-10 w-10 rounded-full"
              >
                {hasNextPage ? (
                  <Link href={`/category/${slug}?page=${page + 1}`}>
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </Button>
            </FadeIn>
          )}
        </>
      ) : (
        <FadeIn className="text-center">
          <p className="text-lg text-gray-500 dark:text-gray-400">
            No blog posts found. Please check your WordPress connection or add some content.
          </p>
          <Button asChild className="mt-4">
            <Link href="/debug">Test WordPress Connection</Link>
          </Button>
        </FadeIn>
      )}
    </div>
  )
}
