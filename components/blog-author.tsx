"use client"
import React, { useState } from 'react'
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { User,Facebook, Mail } from "lucide-react"
import { FadeIn } from "@/components/animations/fade-in"
const BlogAuthor = ({author}:any) => {
  const [showDetails, setShowDetails] = useState(false)
  return (
    <div className="relative">
      <FadeIn>
        <div className="flex items-center gap-3 pt-2">
          <Avatar>
            <AvatarImage 
              src={author.node.avatar?.url || "/placeholder.svg"} 
              alt={author.node.name} 
              onClick={() => setShowDetails((v) => !v)}
              className="cursor-pointer"
            />
            <AvatarFallback>
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
          <div>
            <div 
              className="font-medium cursor-pointer" 
              onClick={() => setShowDetails((v) => !v)}
            >
              {author.node.name}
            </div>
            {/* Animated pop-up description */}
            <div
              className={`absolute left-0 mt-2 z-10  min-w-[180px] max-w-xs rounded-lg bg-white dark:bg-gray-900 p-4 shadow-lg border border-gray-200 dark:border-gray-700 transition-all duration-200 origin-top-left ${showDetails ? 'opacity-100 scale-100 pointer-events-auto' : 'opacity-0 scale-95 pointer-events-none'}`}
              style={{top: '100%'}}
            >
              <div className="absolute -top-2 left-4 w-3 h-3 bg-white dark:bg-gray-900 border-l border-t border-gray-200 dark:border-gray-700 rotate-45"></div>
              <div className="text-sm text-gray-700 dark:text-gray-200">
                {author.node.description || "Marine Engineer"}
              </div>
              <div className='flex items-center mt-2 gap-4'>
                <Facebook className="inline-block h-5 w-5 text-blue-600 cursor-pointer" />
                <Mail className="inline-block h-5 w-5 text-gray-600 ml-2 cursor-pointer" />
              </div>
            </div>
          </div>
        </div>
      </FadeIn>
    </div>
  )
}

export default BlogAuthor
