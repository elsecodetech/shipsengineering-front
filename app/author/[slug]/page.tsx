import { notFound } from "next/navigation"
import Link from "next/link"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Card, CardContent } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, Mail, ExternalLink } from "lucide-react"
import { FadeIn } from "@/components/animations/fade-in"
import { SlideUp } from "@/components/animations/slide-up"
import { getAuthorBySlug, getAllAuthorSlugs } from "@/lib/api"

// Generate static params for all authors
export async function generateStaticParams() {
  try {
    const authors = await getAllAuthorSlugs()
    return authors.map((author) => ({
      slug: author.slug,
    }))
  } catch (error) {
    console.error("Error generating static params for authors:", error)
    return []
  }
}

// Generate metadata for SEO
export async function generateMetadata({ params }) {
  try {
    const author = await getAuthorBySlug(params.slug)

    if (!author) {
      return {
        title: "Author Not Found",
        description: "The requested author could not be found.",
      }
    }

    return {
      title: `${author.name} - Marine Engineering Expert`,
      description: author.description || `Read articles by ${author.name}, a marine engineering expert.`,
      openGraph: {
        title: `${author.name} - Marine Engineering Expert`,
        description: author.description || `Read articles by ${author.name}, a marine engineering expert.`,
        images: author.avatar?.url ? [{ url: author.avatar.url }] : [],
      },
    }
  } catch (error) {
    console.error("Error generating metadata for author:", error)
    return {
      title: "Author",
      description: "Marine engineering expert author page.",
    }
  }
}

export default async function AuthorPage({ params, searchParams }) {
  let author

  try {
    author = await getAuthorBySlug(params.slug)
  } catch (error) {
    console.error("Error fetching author:", error)
    // Try with demo data
    author = getDemoAuthor(params.slug)
  }

  if (!author) {
    notFound()
  }

  // Get current page from URL params
  const currentPage = Number.parseInt(searchParams?.page || "1", 10)
  const postsPerPage = 10

  // Calculate pagination
  const allPosts = author.posts?.nodes || []
  const totalPosts = allPosts.length
  const totalPages = Math.ceil(totalPosts / postsPerPage)

  // Get posts for current page
  const startIndex = (currentPage - 1) * postsPerPage
  const endIndex = startIndex + postsPerPage
  const currentPosts = allPosts.slice(startIndex, endIndex)

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <div className="container mx-auto px-4 py-8">
        {/* Author Header */}
        <FadeIn>
          <Card className="mb-8 bg-white/10 backdrop-blur-sm border-white/20">
            <CardContent className="p-8">
              <div className="flex flex-col md:flex-row items-start gap-6">
                {/* Author Avatar */}
                <div className="flex-shrink-0">
                  <Avatar className="w-32 h-32 border-4 border-white/20">
                    <AvatarImage
                      src={author.avatar?.url || "/placeholder.svg?height=128&width=128"}
                      alt={author.name}
                      className="object-cover"
                    />
                    <AvatarFallback className="text-2xl bg-purple-600">
                      <User className="w-12 h-12" />
                    </AvatarFallback>
                  </Avatar>
                </div>

                {/* Author Info */}
                <div className="flex-1 text-white">
                  <h1 className="text-4xl font-bold mb-2">{author.name}</h1>
                  <p className="text-xl text-gray-300 mb-4">Marine Engineering Expert</p>

                  {author.description && <p className="text-gray-200 mb-6 leading-relaxed">{author.description}</p>}

                  {/* Author Stats */}
                  <div className="flex flex-wrap gap-4 mb-6">
                    <div className="flex items-center gap-2 text-gray-300">
                      <Calendar className="w-4 h-4" />
                      <span>Member since 2023</span>
                    </div>
                    <div className="flex items-center gap-2 text-gray-300">
                      <User className="w-4 h-4" />
                      <span>{totalPosts} Articles</span>
                    </div>
                    {author.email && (
                      <div className="flex items-center gap-2 text-gray-300">
                        <Mail className="w-4 h-4" />
                        <span>Contact Available</span>
                      </div>
                    )}
                  </div>

                  {/* Contact Button */}
                  <Button className="bg-purple-600 hover:bg-purple-700">
                    <Mail className="w-4 h-4 mr-2" />
                    Contact Author
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </FadeIn>

        {/* Posts Section */}
        <div className="mb-8">
          <FadeIn>
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-3xl font-bold text-white">Articles by {author.name}</h2>
              <Badge variant="secondary" className="bg-purple-600/20 text-purple-200">
                {totalPosts} {totalPosts === 1 ? "Article" : "Articles"}
              </Badge>
            </div>
          </FadeIn>

          {/* Posts Grid */}
          {currentPosts.length > 0 ? (
            <>
              <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                {currentPosts.map((post, index) => (
                  <SlideUp key={post.slug} delay={index * 0.1}>
                    <Card className="h-full bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/20 transition-all duration-300 group">
                      <CardContent className="p-0">
                        {/* Featured Image */}
                        {post.featuredImage?.node?.sourceUrl && (
                          <div className="aspect-video overflow-hidden rounded-t-lg">
                            <img
                              src={post.featuredImage.node.sourceUrl || "/placeholder.svg"}
                              alt={post.featuredImage.node.altText || post.title}
                              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                            />
                          </div>
                        )}

                        <div className="p-6">
                          {/* Categories */}
                          {post.categories?.edges?.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {post.categories.edges.slice(0, 2).map((category) => (
                                <Badge
                                  key={category.node.id}
                                  variant="secondary"
                                  className="bg-purple-600/20 text-purple-200 text-xs"
                                >
                                  {category.node.name}
                                </Badge>
                              ))}
                            </div>
                          )}

                          {/* Title */}
                          <h3 className="text-xl font-semibold text-white mb-3 line-clamp-2 group-hover:text-purple-300 transition-colors">
                            {post.title}
                          </h3>

                          {/* Excerpt */}
                          {post.excerpt && (
                            <p
                              className="text-gray-300 text-sm mb-4 line-clamp-3"
                              dangerouslySetInnerHTML={{
                                __html: post.excerpt.replace(/<[^>]*>/g, ""),
                              }}
                            />
                          )}

                          {/* Date */}
                          <div className="flex items-center justify-between">
                            <span className="text-gray-400 text-sm">
                              {new Date(post.date).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                              })}
                            </span>
                            <Link
                              href={`/article/${post.slug}`}
                              className="text-purple-400 hover:text-purple-300 text-sm font-medium flex items-center gap-1"
                            >
                              Read More
                              <ExternalLink className="w-3 h-3" />
                            </Link>
                          </div>
                        </div>
                      </CardContent>
                    </Card>
                  </SlideUp>
                ))}
              </div>
            </>
          ) : (
            <FadeIn>
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardContent className="p-8 text-center">
                  <User className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-white mb-2">No Articles Yet</h3>
                  <p className="text-gray-300">{author.name} hasn't published any articles yet. Check back later!</p>
                </CardContent>
              </Card>
            </FadeIn>
          )}
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <FadeIn>
            <div className="flex justify-center items-center gap-2 mt-8 mb-8">
              {/* Previous Button */}
              {currentPage > 1 && (
                <Link
                  href={`/author/${params.slug}?page=${currentPage - 1}`}
                  className="px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300"
                >
                  ← Previous
                </Link>
              )}

              {/* Page Numbers */}
              <div className="flex gap-1">
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((pageNum) => {
                  // Show first page, last page, current page, and pages around current
                  const showPage = pageNum === 1 || pageNum === totalPages || Math.abs(pageNum - currentPage) <= 2

                  if (!showPage) {
                    // Show ellipsis for gaps
                    if (pageNum === 2 && currentPage > 4) {
                      return (
                        <span key={pageNum} className="px-2 py-2 text-gray-400">
                          ...
                        </span>
                      )
                    }
                    if (pageNum === totalPages - 1 && currentPage < totalPages - 3) {
                      return (
                        <span key={pageNum} className="px-2 py-2 text-gray-400">
                          ...
                        </span>
                      )
                    }
                    return null
                  }

                  return (
                    <Link
                      key={pageNum}
                      href={`/author/${params.slug}?page=${pageNum}`}
                      className={`px-3 py-2 rounded-lg transition-all duration-300 ${
                        pageNum === currentPage
                          ? "bg-purple-600 text-white"
                          : "bg-white/10 backdrop-blur-sm border border-white/20 text-white hover:bg-white/20"
                      }`}
                    >
                      {pageNum}
                    </Link>
                  )
                })}
              </div>

              {/* Next Button */}
              {currentPage < totalPages && (
                <Link
                  href={`/author/${params.slug}?page=${currentPage + 1}`}
                  className="px-4 py-2 bg-white/10 backdrop-blur-sm border border-white/20 text-white rounded-lg hover:bg-white/20 transition-all duration-300"
                >
                  Next →
                </Link>
              )}
            </div>

            {/* Pagination Info */}
            <div className="text-center text-gray-300 text-sm mb-6">
              Showing {startIndex + 1}-{Math.min(endIndex, totalPosts)} of {totalPosts} articles
            </div>
          </FadeIn>
        )}

        {/* Back to Articles */}
        <FadeIn>
          <div className="text-center">
            <Link href="/article">
              <Button variant="outline" className="border-white/20 text-white hover:bg-white/10">
                ← Back to All Articles
              </Button>
            </Link>
          </div>
        </FadeIn>
      </div>
    </div>
  )
}

// Demo author data for fallback
function getDemoAuthor(slug) {
  const demoAuthors = {
    "captain-james-wilson": {
      id: "1",
      name: "Captain James Wilson",
      slug: "captain-james-wilson",
      description:
        "Chief Marine Engineer with 15 years of experience in diesel engine maintenance and troubleshooting. Specialized in large vessel propulsion systems and marine engineering best practices.",
      email: "james.wilson@example.com",
      avatar: {
        url: "/placeholder.svg?height=128&width=128&text=JW",
      },
      posts: {
        nodes: [
          {
            title: "Understanding Marine Diesel Engines: A Comprehensive Guide",
            excerpt:
              "This guide covers the fundamentals of marine diesel engines, their components, and how they power modern ships.",
            slug: "understanding-marine-diesel-engines",
            date: "2023-05-15T12:00:00.000Z",
            featuredImage: {
              node: {
                sourceUrl: "/placeholder.svg?height=400&width=600&text=Marine+Diesel+Engines",
                altText: "Marine Diesel Engine Diagram",
              },
            },
            categories: {
              edges: [
                {
                  node: {
                    id: "cat1",
                    name: "Propulsion",
                    slug: "propulsion",
                  },
                },
                {
                  node: {
                    id: "cat2",
                    name: "Technical",
                    slug: "technical",
                  },
                },
              ],
            },
          },
        ],
      },
    },
    "engineer-sarah-chen": {
      id: "2",
      name: "Engineer Sarah Chen",
      slug: "engineer-sarah-chen",
      description:
        "Senior Marine Engineer specializing in troubleshooting and maintenance of ship engines. Expert in preventive maintenance and engine optimization.",
      email: "sarah.chen@example.com",
      avatar: {
        url: "/placeholder.svg?height=128&width=128&text=SC",
      },
      posts: {
        nodes: [
          {
            title: "Troubleshooting Common Ship Engine Problems",
            excerpt:
              "Learn how to identify and fix the most common issues that occur in ship engines to prevent costly downtime.",
            slug: "troubleshooting-common-engine-problems",
            date: "2023-06-22T10:30:00.000Z",
            featuredImage: {
              node: {
                sourceUrl: "/placeholder.svg?height=400&width=600&text=Engine+Troubleshooting",
                altText: "Engineer troubleshooting a ship engine",
              },
            },
            categories: {
              edges: [
                {
                  node: {
                    id: "cat3",
                    name: "Maintenance",
                    slug: "maintenance",
                  },
                },
                {
                  node: {
                    id: "cat4",
                    name: "Troubleshooting",
                    slug: "troubleshooting",
                  },
                },
              ],
            },
          },
        ],
      },
    },
  }

  return demoAuthors[slug] || null
}
