import "@/app/globals.css"
import { Inter } from "next/font/google"
import { ThemeProvider } from "@/components/theme-provider"
import { SiteHeader } from "@/components/site-header"
import { SiteFooter } from "@/components/site-footer"
import { Suspense } from "react"

const inter = Inter({ subsets: ["latin"] })

export const metadata = {
  title: {
    default: "ShipsEngine - Expert Insights on Ship Engines",
    template: "%s | ShipsEngine",
  },
  description: "Technical knowledge and industry updates from professional marine engineers.",
    generator: 'v0.dev'
}

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className={`${inter.className} min-h-screen bg-background font-sans antialiased`}>
        <ThemeProvider attribute="class" defaultTheme="dark" enableSystem={false}>
          <div className="relative flex min-h-screen flex-col">
            <SiteHeader />
            <main className="flex-1">{children}</main>
            <Suspense fallback={<FooterSkeleton />}>
              <SiteFooter />
            </Suspense>
          </div>
        </ThemeProvider>
      </body>
    </html>
  )
}

function FooterSkeleton() {
  return (
    <footer className="border-t bg-background">
      <div className="container px-4 py-12 md:px-6 md:py-16">
        <div className="grid gap-8 sm:grid-cols-2 md:grid-cols-4 lg:gap-12">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="space-y-4">
              <div className="h-6 w-24 animate-pulse rounded bg-gray-200 dark:bg-gray-800"></div>
              <div className="space-y-2">
                {[1, 2, 3, 4].map((j) => (
                  <div key={j} className="h-4 w-20 animate-pulse rounded bg-gray-200 dark:bg-gray-800"></div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </footer>
  )
}
