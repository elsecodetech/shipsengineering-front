"use client"

import type React from "react"

import Link from "next/link"
import Image from "next/image"
import { usePathname, useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Ship, Search, Twitter, Github, Rss, ChevronRight } from "lucide-react"
import { motion } from "framer-motion"
import { getMenuItems, getSiteSettings, getUserData } from "@/lib/api"

// Mobile menu item component with recursive support
function MobileMenuItem({
  item,
  level,
  onClose,
  getMenuHref,
}: { item: any; level: number; onClose: () => void; getMenuHref: (item: any) => string }) {
  const [isOpen, setIsOpen] = useState(false)
  const hasChildren = item.childItems?.nodes?.length > 0
  const router = useRouter()

  const handleClick = () => {
    if (hasChildren) {
      setIsOpen(!isOpen)
    } else {
      router.push(getMenuHref(item))
      onClose()
    }
  }

  return (
    <div className="flex flex-col">
      <button
        className={`flex items-center justify-between text-white text-lg font-medium py-2 px-1 w-full text-left ${level > 0 ? "pl-" + (level * 4) : ""}`}
        onClick={handleClick}
      >
        <span style={{ paddingLeft: `${level * 16}px` }}>{item.label}</span>
        {hasChildren && <span className="text-purple-400 text-xl">{isOpen ? "–" : "+"}</span>}
      </button>

      {/* Submenu */}
      {hasChildren && isOpen && (
        <div className="flex flex-col">
          {item.childItems.nodes.map((child) => (
            <MobileMenuItem key={child.id} item={child} level={level + 1} onClose={onClose} getMenuHref={getMenuHref} />
          ))}
        </div>
      )}
    </div>
  )
}

// Multi-level dropdown component with precise hover state management
function MultiLevelDropdown({
  items,
  level,
  getMenuHref,
}: { items: any[]; level: number; getMenuHref: (item: any) => string }) {
  const [hoveredItem, setHoveredItem] = useState<string | null>(null)

  return (
    <div
      className={`absolute ${
        level === 1 ? "left-1/2 top-full -translate-x-1/2" : "left-full top-0 translate-x-0"
      } z-50 mt-2 w-48 rounded-lg bg-white py-2 shadow-xl opacity-0 group-hover:opacity-100 group-hover:visible invisible transition-all duration-200 ease-in-out border border-gray-200`}
      style={{ zIndex: 50 + level }}
      onMouseLeave={() => setHoveredItem(null)}
    >
      {/* Dropdown arrow for first level */}
      {level === 1 && (
        <div className="absolute -top-2 left-1/2 -translate-x-1/2 w-4 h-4 bg-white rotate-45 border-l border-t border-gray-200 shadow-md"></div>
      )}

      {items.map((child) => (
        <div
          key={child.id}
          className="relative"
          onMouseEnter={() => setHoveredItem(child.id)}
          onMouseLeave={() => setHoveredItem(null)}
        >
          <Link
            href={getMenuHref(child)}
            className="flex items-center justify-between px-4 py-2 text-sm text-gray-800 hover:bg-purple-100 hover:text-purple-700 transition-colors rounded"
          >
            <span>{child.label}</span>
            {child.childItems?.nodes?.length > 0 && <ChevronRight className="h-4 w-4 text-gray-400" />}
          </Link>

          {/* Recursive submenu - only shows when this specific item is hovered */}
          {child.childItems?.nodes?.length > 0 && hoveredItem === child.id && (
            <div className="absolute left-full top-0">
              <MultiLevelDropdown items={child.childItems.nodes} level={level + 1} getMenuHref={getMenuHref} />
            </div>
          )}
        </div>
      ))}
    </div>
  )
}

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

  const getMenuHref = (item: any) => {
    if (!item.connectedObject) return item.uri
    if (item.connectedObject?.isPostsPage === false) return `/wp-page${item.connectedObject.uri}`
    if (item.connectedObject?.categoryId) return `/category/${item.connectedObject.slug}`
    return item.uri
  }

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

  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className={`sticky top-0 z-40 w-full shadow-lg transition-all duration-300
    bg-gradient-to-r from-purple-600 via-pink-600 to-red-500
    ${scrolled ? "bg-white/10 backdrop-blur-md border-b border-white/30 opacity-85" : ""}`}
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
                  .map((route) => (
                    <MobileMenuItem
                      key={route.id}
                      item={route}
                      level={0}
                      onClose={() => setIsOpen(false)}
                      getMenuHref={getMenuHref}
                    />
                  ))}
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

                  {/* Multi-level Dropdown Submenu */}
                  {route.childItems?.nodes?.length > 0 && (
                    <MultiLevelDropdown items={route.childItems.nodes} level={1} getMenuHref={getMenuHref} />
                  )}
                </div>
              ))}
          </nav>
        </div>
      </div>
    </motion.header>
  )
}
