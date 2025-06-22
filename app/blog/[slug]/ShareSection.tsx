"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Share2 } from "lucide-react"

export default function ShareSection({ title }: { title: string }) {
  const [copied, setCopied] = useState(false)

  const handleShare = async () => {
    const shareData = {
      title,
      url: typeof window !== "undefined" ? window.location.href : "",
    }
    if (navigator.share) {
      try {
        await navigator.share(shareData)
      } catch (e) {
        // user cancelled or error
      }
    } else if (navigator.clipboard) {
      try {
        await navigator.clipboard.writeText(shareData.url)
        setCopied(true)
        setTimeout(() => setCopied(false), 2000)
      } catch (e) {}
    }
  }

  return (
    <div className="bg-gradient-to-r from-purple-600 to-pink-600 rounded-2xl p-6 text-center">
      <h3 className="text-xl font-bold text-white mb-4">Share this article</h3>
      <div className="flex justify-center gap-4">
        <Button
          variant="outline"
          size="sm"
          className="bg-white/10 rounded-full"
          onClick={handleShare}
          type="button"
        >
          <Share2 className="h-4 w-4 mr-2" />
          {copied ? "Copied!" : "Share"}
        </Button>
      </div>
    </div>
  )
}
