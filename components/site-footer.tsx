import Link from "next/link"
import { Ship, Github, Twitter, Linkedin, Mail } from "lucide-react"
import { FadeIn, FadeInStagger } from "@/components/animations/fade-in"
import { getAllCategories,getMenuItems, getUserData } from "@/lib/api"

export async function SiteFooter() {
  const categories = await getAllCategories()
          const menuItems = await getMenuItems()

          const userData = await getUserData()
          const logo = userData?.logo?.node || { sourceUrl: null }
  

  return (
    <footer className="border-t bg-gray-900 text-gray-200">
      <div className="container px-4 py-12 md:px-6 md:py-16">
        <FadeInStagger className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 lg:gap-12" faster>
          <FadeIn className="space-y-4">
            {
              logo.sourceUrl ? (
                <img
                  src={logo}
                  alt="ShipsEngine Logo"
                  className="h-12 w-auto mb-4"
                />
              ) : (
               <Link href="/" className="flex items-center gap-2">
              <Ship className="h-6 w-6 text-sky-600 dark:text-sky-400" />
              <span className="text-xl font-bold">ShipsEngine</span>
            </Link>
              )
            }
         
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Expert insights and technical knowledge about ship engines from professional marine engineers.
            </p>
            {/*
            
                 <div className="flex gap-4">
              <Link
                href="https://twitter.com"
                className="group text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
              >
                <Twitter className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12" />
                <span className="sr-only">Twitter</span>
              </Link>
              <Link
                href="https://github.com"
                className="group text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
              >
                <Github className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12" />
                <span className="sr-only">GitHub</span>
              </Link>
              <Link
                href="https://linkedin.com"
                className="group text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
              >
                <Linkedin className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12" />
                <span className="sr-only">LinkedIn</span>
              </Link>
              <Link
                href="mailto:info@shipsengine.com"
                className="group text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
              >
                <Mail className="h-5 w-5 transition-transform duration-300 group-hover:-rotate-12" />
                <span className="sr-only">Email</span>
              </Link>
            </div>

            */}
       
          </FadeIn>
          <FadeIn>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Navigation</h3>
            <ul className="space-y-2">
                 {menuItems.filter((item) => !item.parentId).map((route) => (
                    <div>
                      {!route.connectedObject ?
                        <Link
                key={route.href}
                href={route.uri}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  route.active ? "text-foreground" : "text-gray-500"
                }`}
              >
                {route.label}
             
              </Link> : route.connectedObject.isPostsPage === false ? (<Link
                key={route.href}
                href={`/wp-page${route.connectedObject.uri}`}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  route.active ? "text-foreground" : "text-gray-500"
                }`}
              >
                {route.label}
              
              </Link>) : route.connectedObject.categoryId ? (<Link
                key={route.href}
                href={`/category/${route.connectedObject.slug}`}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  route.active ? "text-foreground" : "text-gray-500"
                }`}
              >
                {route.label}
         
              </Link>) : null
                      }
 
                    </div>
           
            ))}
            </ul>
          </FadeIn>
          <FadeIn>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Categories</h3>
            <ul className="space-y-2">
              {categories.length > 0 ? (
                categories.slice(0, 6).map((category) => (
                  <li key={category.id}>
                    <Link
                      href={`/category/${category.slug}`}
                      className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                    >
                      {category.name}
                      {category.count && <span className="ml-1 text-xs text-gray-400">({category.count})</span>}
                    </Link>
                  </li>
                ))
              ) : (
                // Fallback categories if WordPress is not connected
                <>
                  <li>
                    <Link
                      href="/blog?category=propulsion"
                      className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                    >
                      Propulsion Systems
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog?category=maintenance"
                      className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                    >
                      Maintenance
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog?category=innovation"
                      className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                    >
                      Innovation
                    </Link>
                  </li>
                  <li>
                    <Link
                      href="/blog?category=troubleshooting"
                      className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                    >
                      Troubleshooting
                    </Link>
                  </li>
                </>
              )}
            </ul>
          </FadeIn>
          <FadeIn>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider">Legal</h3>
            <ul className="space-y-2">
              <li>
                <Link
                  href="/wp-page/privacy"
                  className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                >
                  Privacy Policy
                </Link>
              </li>
              <li>
                <Link
                  href="/wp-page/terms"
                  className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                >
                  Terms of Service
                </Link>
              </li>
              <li>
                <Link
                  href="/wp-page/cookies"
                  className="text-sm text-gray-500 transition-colors hover:text-sky-600 dark:text-gray-400 dark:hover:text-sky-400"
                >
                  Cookie Policy
                </Link>
              </li>
            </ul>
          </FadeIn>
        </FadeInStagger>
        <div className="mt-6 border-t pt-8 flex justify-between items-center flex-col sm:flex-row">
          <p className="text-center text-xs text-gray-500 dark:text-gray-300">
            © {new Date().getFullYear()} ShipsEngine. All rights reserved.
          </p>
           <p className="text-center text-xs text-gray-500 dark:text-gray-300">
           Powered By <a href="https://elsecode.tech" target="__blank" className="text-yellow-400 font-bold">Elsecode LLC</a>
          </p>
        </div>
      </div>
    </footer>
  )
}
