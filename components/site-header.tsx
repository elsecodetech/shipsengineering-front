"use client"

import Link from "next/link"
import Image from "next/image"
import { usePathname } from "next/navigation"
import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { ThemeToggle } from "@/components/theme-toggle"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import { Menu, Ship, X } from "lucide-react"
import { motion } from "framer-motion"
import { WordPressStatusIndicator } from "@/components/wordpress-status-indicator"
import SearchBar from './search-bar'
import { getMenuItems, getSiteSettings } from "@/lib/api"

export function SiteHeader() {
  const pathname = usePathname()
  const [isOpen, setIsOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const [menuItems, setMenuItems] = useState<any[]>([])
  const [siteSettings, setSiteSettings] = useState<{ logo?: { sourceUrl: string; altText: string } } | null>(null)
const [activeRoute, setActiveRoute] = useState<string | null>(null)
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
        setSiteSettings(settings)
      } catch (error) {
        console.error('Failed to load site settings:', error)
      }
    }
    loadSiteSettings()

    async function loadMenuItems() {
      try {
        const menuItems = await getMenuItems()
        setMenuItems( menuItems)
        console.log('Menu items loaded:', menuItems)
      } catch (error) {
        console.error('Failed to load menu items:', error)
      }
    }
    loadMenuItems()
  }, [])


  


  return (
    <motion.header
      initial={{ y: -100 }}
      animate={{ y: 0 }}
      transition={{ duration: 0.3 }}
      className={`sticky top-0 z-40 w-full border-b bg-background/80 backdrop-blur-md transition-shadow duration-300 ${
        scrolled ? "shadow-md" : ""
      }`}
    >
      <div className="container flex h-16 items-center justify-between px-4 md:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2">
            {siteSettings?.logo ? (
              <Image
                src={siteSettings.logo.sourceUrl}
                alt={siteSettings.logo.altText || "Site Logo"}
                width={24}
                height={24}
                className="h-6 w-6"
              />
            ) : (
              <Ship className="h-6 w-6 text-sky-600 dark:text-sky-400" />
            )}
            <span className="text-xl font-bold">ShipsEngine</span>
          </Link>
          <div className="hidden md:block w-[300px]">
            <SearchBar />
          </div>
        </div>
        <div className="flex items-center gap-6">
          <nav className="hidden gap-6 md:flex">
                  {menuItems.map((route) => (
                    <div>
                      {!route.connectedObject ?
                        <Link
                key={route.href}
                href={route.uri}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  activeRoute === route.label ? "text-foreground" : "text-foreground/60"
                }`}
              >
                <div onClick={() => setActiveRoute(route.label)}>
                  {route.label}
                </div>
           
                {activeRoute === route.label && pathname!== "/" && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 h-[2px] w-full bg-sky-600 dark:bg-sky-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link> : route.connectedObject.isPostsPage === false ? (<Link
                key={route.href}
                href={`/wp-page${route.connectedObject.uri}`}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  activeRoute === route.label ? "text-foreground" : "text-foreground/60"
                }`}
              >
                <div onClick={() => setActiveRoute(route.label)}>
 {route.label}
                </div>
               
                {activeRoute === route.label && pathname!== "/" && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 h-[2px] w-full bg-sky-600 dark:bg-sky-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>) : route.connectedObject.categoryId ? (<Link
                key={route.href}
                href={`/category/${route.connectedObject.slug}`}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  activeRoute === route.label ? "text-foreground" : "text-foreground/60"
                }`}
               
              >
                <div  onClick={() => setActiveRoute(route.label)}>
      {route.label}
                </div>
          
                {activeRoute === route.label && pathname!== "/" && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 h-[2px] w-full bg-sky-600 dark:bg-sky-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>) : null
                      }
 
                    </div>
           
            ))}

          </nav>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild className="md:hidden">
                <Button variant="ghost" size="icon" aria-label="Menu" className="rounded-full">
                  <Menu className="h-5 w-5" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[400px]">
                <div className="flex items-center justify-between">
                  <Link href="/" className="flex items-center gap-2" onClick={() => setIsOpen(false)}>
                    {siteSettings?.logo ? (
                      <Image
                        src={siteSettings.logo.sourceUrl}
                        alt={siteSettings.logo.altText || "Site Logo"}
                        width={24}
                        height={24}
                        className="h-6 w-6"
                      />
                    ) : (
                      <Ship className="h-6 w-6 text-sky-600 dark:text-sky-400" />
                    )}
                    <span className="text-xl font-bold">ShipsEngine</span>
                  </Link>
               
                </div>
                <div className="my-4">
                  <SearchBar />
                </div>
                <nav className="mt-8 flex flex-col gap-4">
                  {menuItems.map((route) => (
                    <div>
                      {!route.connectedObject ?
                        <Link
                key={route.href}
                href={route.uri}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  route.active ? "text-foreground" : "text-foreground/60"
                }`}
              >
                {route.label}
                {route.active && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 h-[2px] w-full bg-sky-600 dark:bg-sky-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link> : route.connectedObject.isPostsPage === false ? (<Link
                key={route.href}
                href={`/wp-page${route.connectedObject.uri}`}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  route.active ? "text-foreground" : "text-foreground/60"
                }`}
              >
                {route.label}
                {route.active && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 h-[2px] w-full bg-sky-600 dark:bg-sky-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>) : route.connectedObject.categoryId ? (<Link
                key={route.href}
                href={`/category/${route.connectedObject.slug}`}
                className={`relative text-sm font-medium transition-colors hover:text-foreground/80 ${
                  route.active ? "text-foreground" : "text-foreground/60"
                }`}
              >
                {route.label}
                {route.active && (
                  <motion.span
                    layoutId="activeNav"
                    className="absolute -bottom-[21px] left-0 h-[2px] w-full bg-sky-600 dark:bg-sky-400"
                    transition={{ type: "spring", stiffness: 380, damping: 30 }}
                  />
                )}
              </Link>) : null
                      }
 
                    </div>
           
            ))}
                  <div className="mt-4 flex items-center gap-2">
                    <span className="text-sm">Theme:</span>
                    <ThemeToggle />
                  </div>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </motion.header>
  )
}
