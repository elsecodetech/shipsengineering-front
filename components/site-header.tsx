"use client"

import type React from "react"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Ship, Search, Twitter, Github, Rss } from "lucide-react"
import { motion } from "framer-motion"
import { getMenuItems, getSiteSettings, getUserData } from "@/lib/api"

export function SiteHeader() {
  const pathname = usePathname()
  const router = useRouter()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [siteSettings, setSiteSettings] = useState(null)
  const [searchQuery, setSearchQuery] = useState("")
  const [showSearch, setShowSearch] = useState(false)
      const [openSubmenu, setOpenSubmenu] = useState(false)
      


  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 10)
    }

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  useEffect(() => {
    async function loadSiteSettings() {
      try {
        const settings = await getSiteSettings()
        const userData = await getUserData()
        console.log("User Data:", userData)

        setSiteSettings(userData.logo.node.sourceUrl)
      } catch (error) {
        console.error("Failed to load site settings:", error)
      }
    }
    loadSiteSettings()

    async function loadMenuItems() {
      try {
        const menuItems = await getMenuItems()
        setMenuItems(menuItems)
      } catch (error) {
        console.error("Failed to load menu items:", error)
      }
    }
    loadMenuItems()
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery("")
    }
  }

  const handleMobileSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchQuery.trim()) {
      router.push(`/search?q=${encodeURIComponent(searchQuery.trim())}`)
      setSearchQuery("")
      setIsOpen(false) // Close mobile menu after search
    }
  }

  function getMenuHref(item: any) {
  if (!item.connectedObject) return item.uri
  if (item.connectedObject?.isPostsPage === false) return `/wp-page${item.connectedObject.uri}`
  if (item.connectedObject?.categoryId) return `/category/${item.connectedObject.slug}`
  return item.uri
}


  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className={`sticky top-0 z-40 w-full shadow-lg transition-all duration-300
    bg-gradient-to-r from-purple-600 via-pink-600 to-red-500
    ${scrolled ? 'bg-white/10 backdrop-blur-md border-b border-white/30 opacity-85' : ''}`}
    >
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        {/* Left side - Contact info */}
      

        {/* Center - Logo */}
        <div className="flex items-center gap-2">
          <Link href="/" className="flex items-center gap-2">
            {siteSettings ? (
              <Image
                src={siteSettings || "/placeholder.svg"}
                alt={siteSettings || "Site Logo"}
                width={32}
                height={32}
                className="h-8 w-8"
              />
            ) : (
              <div className="flex items-center gap-2">
              <Ship className="h-8 w-8 text-white" />

 <div className="text-center">
              <div className="text-2xl font-bold text-white tracking-wider">SHIPS</div>
              <div className="text-xs text-white/80 tracking-widest">ENGINE</div>
            </div>
              </div>
            )}
           
          </Link>
        </div>

        {/* Right side - Search icon */}
        <div className="flex items-center">
          {/* Desktop Search Toggle and Form */}
          <div className="hidden md:block relative">
            {!showSearch ? (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => setShowSearch(true)}
                className="text-white/80 hover:text-white hover:bg-white/10 rounded-full"
              >
                <Search className="h-4 w-4" />
              </Button>
            ) : (
              <motion.div
                initial={{ width: 40, opacity: 0 }}
                animate={{ width: 240, opacity: 1 }}
                exit={{ width: 40, opacity: 0 }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                className="flex items-center gap-2 overflow-hidden"
              >
                <form onSubmit={handleSearch} className="flex items-center w-full">
                  <div className="relative flex-1">
                    <Input
                      type="search"
                      placeholder="Search articles..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      onBlur={() => {
                        if (!searchQuery.trim()) {
                          setShowSearch(false)
                        }
                      }}
                      autoFocus
                      className="w-full h-8 bg-white/10 border-white/20 text-white placeholder:text-white/60 focus:bg-white/20 focus:border-white/40 focus:ring-1 focus:ring-white/30 pr-8"
                    />
                    <Button
                      type="submit"
                      size="sm"
                      variant="ghost"
                      className="absolute right-0 top-0 h-8 w-8 p-0 text-white/80 hover:text-white hover:bg-white/10"
                    >
                      <Search className="h-3 w-3" />
                    </Button>
                  </div>
                </form>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setShowSearch(false)
                    setSearchQuery("")
                  }}
                  className="text-white/80 hover:text-white hover:bg-white/10 rounded-full h-8 w-8 flex-shrink-0"
                >
                  ✕
                </Button>
              </motion.div>
            )}
          </div>

          {/* Mobile Menu */}
          <Sheet open={isOpen} onOpenChange={setIsOpen}>
            <SheetTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="text-white hover:bg-white/10 md:hidden"
                onClick={() => setIsOpen(true)}
              >
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-[300px] sm:w-[400px] bg-gray-900 border-gray-800">
              <div className="flex items-center justify-between mb-6">
                <Link href="/" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
                  {siteSettings?.logo ? (
                    <Image
                      src={siteSettings.logo.sourceUrl || "/placeholder.svg"}
                      alt={siteSettings.logo.altText || "Site Logo"}
                      width={24}
                      height={24}
                      className="h-6 w-6"
                    />
                  ) : (
                    <Ship className="h-6 w-6 text-white" />
                  )}
                  <div className="text-center">
                    <div className="text-lg font-bold text-white tracking-wider">SHIPS</div>
                    <div className="text-xs text-white/80 tracking-widest">ENGINE</div>
                  </div>
                </Link>
              </div>

              {/* Mobile Search */}
              <form onSubmit={handleMobileSearch} className="mb-6">
                <div className="relative">
                  <Input
                    type="search"
                    placeholder="Search articles..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full bg-gray-800 border-gray-700 text-white placeholder:text-gray-400 focus:border-purple-500 focus:ring-1 focus:ring-purple-500"
                  />
                  <Button
                    type="submit"
                    size="sm"
                    variant="ghost"
                    className="absolute right-0 top-0 h-10 w-10 p-0 text-gray-400 hover:text-white"
                  >
                    <Search className="h-4 w-4" />
                  </Button>
                </div>
              </form>

              {/* Mobile Navigation */}
           <nav className="flex flex-col gap-2 mb-6">
  {menuItems
    .filter((item) => !item.parentId) // Only top-level
    .map((route) => {
      const hasChildren = route.childItems?.nodes?.length > 0

      return (
        <div key={route.id} className="flex flex-col">
          <button
            className="flex items-center justify-between text-white text-lg font-medium py-2 px-1 w-full text-left"
            onClick={() => hasChildren ? setOpenSubmenu((prev) => !prev) : router.push(getMenuHref(route))}
          >
            {route.label}
            {hasChildren && (
              <span className="text-purple-400 text-xl">
                {openSubmenu ? "–" : "+"}
              </span>
            )}
          </button>

          {/* Submenu */}
          {hasChildren && openSubmenu && (
            <div className="pl-4 mt-1 flex flex-col gap-2">
              {route.childItems.nodes.map((child) => (
                <Link
                  key={child.id}
                  href={getMenuHref(child)}
                  className="text-gray-300 text-base hover:text-white transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  {child.label}
                </Link>
              ))}
            </div>
          )}
        </div>
      )
    })}
</nav>


              {/* Mobile Social Icons */}
              <div className="flex items-center gap-4 pt-4 border-t border-gray-800">
                <Link
                  href="https://twitter.com"
                  className="text-white/80 hover:text-white transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <Twitter className="h-5 w-5" />
                </Link>
                <Link
                  href="https://github.com"
                  className="text-white/80 hover:text-white transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <Github className="h-5 w-5" />
                </Link>
                <Link
                  href="/rss"
                  className="text-white/80 hover:text-white transition-colors"
                  onClick={() => setIsOpen(false)}
                >
                  <Rss className="h-5 w-5" />
                </Link>
              </div>
            </SheetContent>
          </Sheet>
        </div>
      </div>

      {/* Navigation bar */}
      <div className="border-t border-white/20 bg-black/20 backdrop-blur-sm">
        <div className="container px-4 md:px-6">
          <nav className="hidden md:flex items-center justify-center gap-8 py-3">
     {menuItems
  .filter((item) => !item.parentId) // Only top-level
  .map((route) => (
    <div key={route.id} className="group relative">
      <Link
        href={getMenuHref(route)}
        className="text-white/90 hover:text-white text-sm font-medium transition-colors uppercase tracking-wide px-2 py-2 block"
      >
        {route.label}
      </Link>

      {/* Dropdown Submenu */}
      {route.childItems?.nodes?.length > 0 && (
        <div className="absolute left-1/2 top-full z-50 mt-2 w-48 -translate-x-1/2 rounded-lg bg-white py-2 shadow-xl opacity-0 group-hover:opacity-100 group-hover:visible invisible transition-all duration-200 ease-in-out border border-gray-200">
          {/* Dropdown arrow */}
          <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-200 shadow-md"></div>
          {route.childItems.nodes.map((child) => (
            <Link
              key={child.id}
              href={getMenuHref(child)}
              className="block px-4 py-2 text-sm text-gray-800 hover:bg-purple-100 hover:text-purple-700 transition-colors rounded"
            >
              {child.label}
            </Link>
          ))}
        </div>
      )}
    </div>
))}


          </nav>
        </div>
      </div>
    </motion.header>
  )
}
