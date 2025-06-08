import Link from "next/link"
import Image from "next/image"
import { formatDate } from "@/lib/utils"
import { getAllPostsForHome, getUserData } from "@/lib/api"
import { Button } from "@/components/ui/button"
import { Anchor, Ship, ArrowRight } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import { SlideUp } from "@/components/animations/slide-up"
import { WavyBackground } from "@/components/animations/wavy-background"

export default async function Home() {
  const allPosts = await getAllPostsForHome()
  const featuredPosts = allPosts.slice(0, 3)
  const recentPosts = allPosts.slice(3, 9)
  const userData = await getUserData()
  console.log("User Data:", userData)

  return (
    <div className="flex min-h-screen flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden py-20 md:py-28 lg:py-32">
        <WavyBackground className="absolute inset-0 z-0" />
        <div className="container relative z-10 px-4 md:px-6">
          <div className="grid gap-6 lg:grid-cols-2 lg:gap-12">
            <FadeIn className="flex flex-col justify-center space-y-6">
              <div className="space-y-4">
                <div className="inline-flex items-center rounded-full border border-sky-200 bg-sky-50 px-3 py-1 text-sm font-medium text-sky-800 dark:border-sky-800/30 dark:bg-sky-900/20 dark:text-sky-300">
                  <span className="mr-1 h-2 w-2 animate-pulse rounded-full bg-sky-500"></span> Expert Marine Engineering
                </div>
                <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl">
             
                  <span className="bg-gradient-to-r from-sky-600 to-teal-500 bg-clip-text text-transparent dark:from-sky-400 dark:to-teal-300">
                    {userData.headlin}
                  </span>
                </h1>
                <p className="max-w-[600px] text-gray-500 dark:text-gray-400 md:text-xl">
                  {userData.subHeadline}
                </p>
              </div>
              <div className="flex flex-col gap-2 min-[400px]:flex-row">
                <Button asChild size="lg" className="group relative overflow-hidden rounded-full">
                  <Link href="/blog" className="flex items-center gap-1">
                    Explore Articles
                    <ArrowRight className="ml-1 h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" />
                  </Link>
                </Button>
                <Button variant="outline" size="lg" asChild className="rounded-full">
                  <Link href="/wp-page/about">About ShipsEngine</Link>
                </Button>
              </div>
            </FadeIn>
       
          </div>
        </div>
      </section>

      {/* Featured Posts */}
      <section className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <FadeIn className="flex flex-col items-start justify-between gap-4 md:flex-row md:items-center">
            <div>
              <h2 className="text-3xl font-bold tracking-tight">Featured Articles</h2>
              <p className="text-gray-500 dark:text-gray-400">Expert analysis and insights from our top engineers</p>
            </div>
            <Button variant="ghost" asChild className="group">
              <Link href="/blog" className="flex items-center gap-2">
                View all articles
                <Anchor className="h-4 w-4 transition-transform duration-300 group-hover:rotate-12" />
              </Link>
            </Button>
          </FadeIn>
          <FadeInStagger className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3" faster>
            {featuredPosts.map((post, index) => (
              <FadeIn key={post.slug} className="h-full">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group relative flex h-full flex-col overflow-hidden rounded-xl border bg-white shadow-md transition-all duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-gray-800 dark:bg-gray-950"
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
                    <h3 className="mb-2 text-xl font-bold transition-colors duration-300 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                      {post.title}
                    </h3>
                    <div
                      className="mb-4 flex-1 text-gray-500 dark:text-gray-400 line-clamp-2"
                      dangerouslySetInnerHTML={{ __html: post.excerpt }}
                    />
                    <div className="mt-auto flex items-center gap-2">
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
        </div>
      </section>

      {/* Recent Posts */}
      <section className="relative overflow-hidden py-16 md:py-24">
        <div className="absolute inset-0 bg-gradient-to-b from-gray-50 to-white dark:from-gray-950 dark:to-gray-900"></div>
        <div className="container relative z-10 px-4 md:px-6">
          <FadeIn>
            <h2 className="mb-10 text-3xl font-bold tracking-tight">Recent Articles</h2>
          </FadeIn>
          <FadeInStagger className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3" faster>
            {recentPosts.map((post) => (
              <FadeIn key={post.slug} className="h-full">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-xl border bg-white p-6 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-md dark:border-gray-800 dark:bg-gray-950"
                >
                  <div className="mb-2 text-sm text-gray-500 dark:text-gray-400">
                    {formatDate(post.date)} • {post.author.node.name}
                  </div>
                  <h3 className="mb-2 text-lg font-semibold transition-colors duration-300 group-hover:text-sky-600 dark:group-hover:text-sky-400">
                    {post.title}
                  </h3>
                  <div
                    className="mb-4 flex-1 text-sm text-gray-500 dark:text-gray-400 line-clamp-2"
                    dangerouslySetInnerHTML={{ __html: post.excerpt }}
                  />
                  <div className="mt-auto flex items-center gap-2">
                    <span className="text-sm font-medium text-sky-600 dark:text-sky-400">Read more</span>
                    <ArrowRight className="h-3 w-3 transition-transform duration-300 group-hover:translate-x-1 text-sky-600 dark:text-sky-400" />
                  </div>
                </Link>
              </FadeIn>
            ))}
          </FadeInStagger>
          <FadeIn className="mt-10 flex justify-center">
            <Button asChild variant="outline" className="rounded-full">
              <Link href="/blog">View all articles</Link>
            </Button>
          </FadeIn>
        </div>
      </section>

      {/* Newsletter */}
      <section className="py-16 md:py-24">
        <div className="container px-4 md:px-6">
          <FadeIn>
            <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-sky-50 via-sky-50 to-teal-50 p-8 shadow-lg dark:from-sky-950/50 dark:via-sky-900/30 dark:to-teal-900/30 md:p-12 lg:p-16">
              <div className="absolute inset-0 bg-grid-pattern opacity-10"></div>
              <div className="relative z-10 mx-auto max-w-2xl text-center">
                <Ship className="mx-auto mb-6 h-12 w-12 text-sky-600 dark:text-sky-400" />
                <h2 className="mb-3 text-3xl font-bold tracking-tight md:text-4xl">Stay Updated</h2>
                <p className="mb-8 text-gray-600 dark:text-gray-300 md:text-lg">
                  Subscribe to our newsletter for the latest insights on marine engineering and ship engines.
                </p>
                <form className="flex flex-col gap-3 sm:flex-row">
                  <input
                    type="email"
                    placeholder="Enter your email"
                    className="flex h-12 w-full rounded-full border border-input bg-background px-4 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                  />
                  <Button type="submit" className="h-12 rounded-full sm:w-auto">
                    Subscribe
                  </Button>
                </form>
              </div>
            </div>
          </FadeIn>
        </div>
      </section>
    </div>
  )
}
