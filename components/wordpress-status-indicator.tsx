"use client"

import { useState, useEffect } from "react"
import { Badge } from "@/components/ui/badge"
import { CheckCircle, XCircle, AlertCircle } from "lucide-react"

export function WordPressStatusIndicator() {
  const [status, setStatus] = useState<"checking" | "connected" | "demo" | "error">("checking")

  useEffect(() => {
    const checkStatus = async () => {
      const apiUrl = process.env.NEXT_PUBLIC_WORDPRESS_API_URL

      if (!apiUrl || apiUrl === "https://your-wordpress-site.com/graphql") {
        setStatus("demo")
        return
      }

      try {
        const response = await fetch("/api/test-wordpress", {
          method: "POST",
        })
        const result = await response.json()

        if (result.success) {
          setStatus("connected")
        } else {
          setStatus("error")
        }
      } catch (error) {
        setStatus("error")
      }
    }

    checkStatus()
  }, [])

  const getStatusConfig = () => {
    switch (status) {
      case "connected":
        return {
          icon: <CheckCircle className="h-3 w-3" />,
          text: "WordPress Connected",
          variant: "default" as const,
          className: "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400",
        }
      case "demo":
        return {
          icon: <AlertCircle className="h-3 w-3" />,
          text: "Demo Mode",
          variant: "secondary" as const,
          className: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400",
        }
      case "error":
        return {
          icon: <XCircle className="h-3 w-3" />,
          text: "Connection Error",
          variant: "destructive" as const,
          className: "bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400",
        }
      default:
        return {
          icon: <AlertCircle className="h-3 w-3" />,
          text: "Checking...",
          variant: "outline" as const,
          className: "",
        }
    }
  }

  const config = getStatusConfig()

  return (
    <Badge variant={config.variant} className={`flex items-center gap-1 ${config.className}`}>
      {config.icon}
      {config.text}
    </Badge>
  )
}
