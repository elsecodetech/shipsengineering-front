"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { CheckCircle, XCircle, Loader2 } from "lucide-react"

export function WordPressConnectionTest() {
  const [status, setStatus] = useState<"idle" | "testing" | "success" | "error">("idle")
  const [message, setMessage] = useState("")

  const testConnection = async () => {
    setStatus("testing")
    setMessage("")

    try {
      const response = await fetch("/api/test-wordpress", {
        method: "POST",
      })

      const result = await response.json()

      if (result.success) {
        setStatus("success")
        setMessage(`Connected successfully! Found ${result.postCount} posts.`)
      } else {
        setStatus("error")
        setMessage(result.error || "Connection failed")
      }
    } catch (error) {
      setStatus("error")
      setMessage("Failed to test connection")
    }
  }

  return (
    <Card className="w-full max-w-md">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          WordPress Connection Test
          {status === "success" && <CheckCircle className="h-5 w-5 text-green-500" />}
          {status === "error" && <XCircle className="h-5 w-5 text-red-500" />}
          {status === "testing" && <Loader2 className="h-5 w-5 animate-spin text-blue-500" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <Button onClick={testConnection} disabled={status === "testing"} className="w-full">
          {status === "testing" ? "Testing..." : "Test WordPress Connection"}
        </Button>
        {message && <p className={`text-sm ${status === "success" ? "text-green-600" : "text-red-600"}`}>{message}</p>}
        <div className="text-xs text-gray-500">
          <p>WordPress API URL: {process.env.NEXT_PUBLIC_WORDPRESS_API_URL || "Not configured"}</p>
          <p>Status: {process.env.NEXT_PUBLIC_WORDPRESS_API_URL ? "Configured" : "Missing environment variable"}</p>
        </div>
      </CardContent>
    </Card>
  )
}
