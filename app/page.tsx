"use client"

import Link from "next/link"
import Image from "next/image"
import { formatDate } from "@/lib/utils"
import { getFeaturedPosts, getPostsSimplePagination, getAllPostsWithBatching, getUserData } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, MessageCircle, Calendar } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import { useState, useEffect } from "react"
import { FullPageLoading } from "@/components/loading-skeleton"

const gradients = [
  "gradient-blue",
  "gradient-orange",
  "gradient-purple",
  "gradient-pink",
  "gradient-yellow",
  "gradient-teal",
  "gradient-red",
  "gradient-green",
]

export default function BlogPage({ searchParams }) {
  const [featuredPosts, setFeaturedPosts] = useState([])
  const [icymiPosts, setIcymiPosts] = useState([])
  const [userData, setUserData] = useState(null)
  const [loading, setLoading] = useState(true)
  const [featuredLoading, setFeaturedLoading] = useState(false)
  const [featuredPage, setFeaturedPage] = useState(1)
  const [totalFeaturedPosts, setTotalFeaturedPosts] = useState(0)
  const [allPosts, setAllPosts] = useState([]) // Store all posts
  const [useAllPosts, setUseAllPosts] = useState(false) // Toggle for all posts vs paginated

  const page = Number(searchParams?.page) || 1
  const featuredPostsPerPage = 6
  const icymiPostsPerPage = 8

  // Load initial data and ICYMI posts
  useEffect(() => {
    async function loadInitialData() {
      setLoading(true)
      try {
        const [userDataResult, icymiData] = await Promise.all([
          getUserData(),
          getFeaturedPosts(), // Load ICYMI posts
        ])
        setUserData(userDataResult)
        setIcymiPosts(icymiData.posts || [])
      } catch (error) {
        console.error("Failed to load initial data:", error)
      } finally {
        setLoading(false)
      }
    }
    loadInitialData()
  }, [])

  // Load featured posts - try simple pagination first
  useEffect(() => {
    async function loadFeaturedPosts() {
      setFeaturedLoading(true)
      try {
        console.log("Loading featured posts...")

        // Try simple pagination first
        const featuredData = await getPostsSimplePagination(featuredPage, featuredPostsPerPage)
        console.log("Featured data:", featuredData)

        if (featuredData.posts && featuredData.posts.length > 0) {
          setFeaturedPosts(featuredData.posts)
          setTotalFeaturedPosts(featuredData.total)
          console.log(`Loaded ${featuredData.posts.length} posts out of ${featuredData.total} total`)
        } else {
          console.log("No posts from simple pagination, trying to load all posts...")
          // If simple pagination fails, try loading all posts
          const allPostsData = await getAllPostsWithBatching()
          console.log("All posts data:", allPostsData)

          if (allPostsData && allPostsData.length > 0) {
            setAllPosts(allPostsData)
            setTotalFeaturedPosts(allPostsData.length)
            setUseAllPosts(true)

            // Set current page posts
            const startIndex = (featuredPage - 1) * featuredPostsPerPage
            const endIndex = startIndex + featuredPostsPerPage
            setFeaturedPosts(allPostsData.slice(startIndex, endIndex))
            console.log(`Using all posts: ${allPostsData.length} total, showing ${startIndex}-${endIndex}`)
          } else {
            console.log("No posts found from any method")
            setFeaturedPosts([])
            setTotalFeaturedPosts(0)
          }
        }
      } catch (error) {
        console.error("Failed to load featured posts:", error)
        setFeaturedPosts([])
        setTotalFeaturedPosts(0)
      } finally {
        setFeaturedLoading(false)
      }
    }
    loadFeaturedPosts()
  }, [featuredPage])

  // Handle pagination when using all posts
  useEffect(() => {
    if (useAllPosts && allPosts.length > 0) {
      const startIndex = (featuredPage - 1) * featuredPostsPerPage
      const endIndex = startIndex + featuredPostsPerPage
      setFeaturedPosts(allPosts.slice(startIndex, endIndex))
      console.log(
        `Pagination: showing posts ${startIndex + 1}-${Math.min(endIndex, allPosts.length)} of ${allPosts.length}`,
      )
    }
  }, [featuredPage, allPosts, useAllPosts])

  const totalFeaturedPages = Math.ceil(totalFeaturedPosts / featuredPostsPerPage)

  const handleFeaturedNext = () => {
    if (featuredPage < totalFeaturedPages) {
      setFeaturedPage((prev) => prev + 1)
    }
  }

  const handleFeaturedPrev = () => {
    if (featuredPage > 1) {
      setFeaturedPage((prev) => prev - 1)
    }
  }

  if (loading) {
    return <FullPageLoading />
  }

  return (
    <div className="min-h-screen bg-gray-900">
      {/* THIS, JUST IN Section */}
      <section className="py-12">
        <div className="container px-4 md:px-6">
          <FadeIn className="mb-8">
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-col md:flex-row items-center gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-2 h-8 bg-gradient-to-b from-purple-500 to-pink-500 rounded-full"></div>
                  <h1 className="text-3xl font-bold text-white tracking-wider">JUST IN</h1>
                </div>

                <div className="text-sm text-gray-400 uppercase tracking-wider">HOT OFF THE DOCKS</div>
              </div>

              {/* Featured Section Pagination */}
              {totalFeaturedPages > 1 && (
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={featuredPage <= 1 || featuredLoading}
                    onClick={handleFeaturedPrev}
                    className="border-gray-600 text-gray-400 hover:bg-gray-800 rounded-full disabled:opacity-50"
                  >
                    <ChevronLeft className="h-4 w-4" />
                  </Button>
                  <span className="text-gray-400 text-sm min-w-[60px] text-center">
                    {featuredLoading ? "..." : `${featuredPage} / ${totalFeaturedPages}`}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={featuredPage >= totalFeaturedPages || featuredLoading}
                    onClick={handleFeaturedNext}
                    className="border-gray-600 text-gray-400 hover:bg-gray-800 rounded-full disabled:opacity-50"
                  >
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              )}
            </div>
          </FadeIn>

          {/* Debug info */}
          {process.env.NODE_ENV === "development" && (
            <div className="mb-4 p-4 bg-gray-800 rounded text-white text-sm">
              <p>Debug Info:</p>
              <p>Featured Posts: {featuredPosts.length}</p>
              <p>Total Posts: {totalFeaturedPosts}</p>
              <p>Current Page: {featuredPage}</p>
              <p>Total Pages: {totalFeaturedPages}</p>
              <p>Using All Posts: {useAllPosts ? "Yes" : "No"}</p>
              <p>Loading: {featuredLoading ? "Yes" : "No"}</p>
            </div>
          )}

          {/* Featured Posts Grid */}
          {featuredLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="h-64 rounded-2xl bg-gray-800 animate-pulse" />
              ))}
            </div>
          ) : (
            featuredPosts.length > 0 && (
              <FadeInStagger key={featuredPage} className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 mb-16" faster>
                {featuredPosts.map((post, index) => (
                  <FadeIn key={`${post.slug}-${featuredPage}`}>
                    <Link
                      href={`/article/${post.slug}`}
                      className={`group block relative overflow-hidden rounded-2xl h-64 transition-all duration-300 hover:scale-105 hover:shadow-2xl`}
                      style={{
                        backgroundImage: `url(${post.featuredImage?.node?.sourceUrl || userData?.contentPlaceholderImage?.node?.sourceUrl || "/placeholder.svg?height=256&width=384"})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                        backgroundRepeat: "no-repeat",
                      }}
                    >
                      {/* Add overlay for better text readability */}
                      <div className={`absolute inset-0 ${gradients[index % gradients.length]} opacity-80`}></div>

                      <div className="relative z-10 h-full flex flex-col justify-between text-white p-6">
                        <div>
                          <h2 className="text-lg font-bold mb-3 line-clamp-3 group-hover:text-white/90 transition-colors">
                            {post.title}
                          </h2>
                          <div
                            className="text-sm opacity-90 line-clamp-2"
                            dangerouslySetInnerHTML={{ __html: post.excerpt }}
                          />
                        </div>

                        <div className="flex items-center justify-between text-xs opacity-80">
                          <div className="flex items-center gap-3">
                            <span className="flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDate(post.date)}
                            </span>
                          </div>
                        </div>

                        {/* Categories */}
                        <div className="flex flex-wrap gap-1 mt-2">
                          {post.categories?.edges?.slice(0, 2).map(({ node }) => (
                            <span key={node.id} className="text-xs bg-white/20 px-2 py-1 rounded-full">
                              {node.name}
                            </span>
                          ))}
                        </div>
                      </div>
                    </Link>
                  </FadeIn>
                ))}
              </FadeInStagger>
            )
          )}

          {/* Show total posts info */}
          {totalFeaturedPosts > 0 && (
            <div className="text-center mb-8">
              <p className="text-gray-400 text-sm">
                Showing {(featuredPage - 1) * featuredPostsPerPage + 1} -{" "}
                {Math.min(featuredPage * featuredPostsPerPage, totalFeaturedPosts)} of {totalFeaturedPosts} posts
              </p>
            </div>
          )}
        </div>
      </section>

      {/* ICYMI Section */}
      {icymiPosts.length > 0 && (
        <section className="py-12 border-t border-gray-800">
          <div className="container px-4 md:px-6">
            <FadeIn className="mb-8">
              <div className="flex items-center gap-3 mb-6">
                <div className="w-2 h-8 bg-gradient-to-b from-yellow-500 to-orange-500 rounded-full"></div>
                <h2 className="text-3xl font-bold text-white tracking-wider">ICYMI</h2>
                <div className="text-sm text-gray-400 uppercase tracking-wider">
                  RECENT HIGHLIGHTS FOR THE MARINE SPHERE
                </div>
              </div>
            </FadeIn>

            <FadeInStagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4" faster>
              {icymiPosts.map((post, index) => (
                <FadeIn key={post.slug}>
                  <Link
                    href={`/article/${post.slug}`}
                    className={`group block relative overflow-hidden rounded-2xl ${gradients[(index + 6) % gradients.length]} p-6 h-64 transition-all duration-300 hover:scale-105 hover:shadow-2xl`}
                  >
                    <div className="relative z-10 h-full flex flex-col justify-between text-white">
                      <div>
                        <h3 className="text-lg font-bold mb-3 line-clamp-3 group-hover:text-white/90 transition-colors">
                          {post.title}
                        </h3>
                        <div
                          className="text-sm opacity-90 line-clamp-2"
                          dangerouslySetInnerHTML={{ __html: post.excerpt }}
                        />
                      </div>

                      <div className="flex items-center justify-between text-xs opacity-80">
                        <div className="flex items-center gap-3">
                          <span className="flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDate(post.date)}
                          </span>
                          <span className="flex items-center gap-1">
                            <MessageCircle className="h-3 w-3" />
                            {Math.floor(Math.random() * 50)} COMMENTS
                          </span>
                        </div>
                      </div>

                      {/* Categories */}
                      <div className="flex flex-wrap gap-1 mt-2">
                        {post.categories?.edges?.slice(0, 2).map(({ node }) => (
                          <span key={node.id} className="text-xs bg-white/20 px-2 py-1 rounded-full">
                            {node.name}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Decorative image */}
                    <div className="absolute top-4 right-4 w-12 h-12 opacity-20">
                      <Image
                        src={
                          post.featuredImage?.node?.sourceUrl ||
                          userData?.contentPlaceholderImage?.node?.sourceUrl ||
                          "/placeholder.svg?height=48&width=48" ||
                          "/placeholder.svg"
                        }
                        alt=""
                        width={48}
                        height={48}
                        className="w-full h-full object-cover rounded-lg"
                      />
                    </div>
                  </Link>
                </FadeIn>
              ))}
            </FadeInStagger>
          </div>
        </section>
      )}

      {/* No posts message */}
      {featuredPosts.length === 0 && icymiPosts.length === 0 && !loading && !featuredLoading && (
        <section className="py-16">
          <div className="container px-4 md:px-6">
            <FadeIn className="text-center">
              <div className="bg-gray-800 rounded-2xl p-12">
                <p className="text-xl text-gray-300 mb-6">
                  No blog posts found. Please check your WordPress connection or add some content.
                </p>
                <Button
                  asChild
                  className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 rounded-full"
                >
                  <Link href="/debug">Test WordPress Connection</Link>
                </Button>
              </div>
            </FadeIn>
          </div>
        </section>
      )}
    </div>
  )
}
