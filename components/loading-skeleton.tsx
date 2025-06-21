"use client"

import { motion } from "framer-motion"

interface LoadingSkeletonProps {
  count?: number
  className?: string
}

export function LoadingSkeleton({ count = 6, className = "" }: LoadingSkeletonProps) {
  return (
    <div className={`grid gap-6 sm:grid-cols-2 lg:grid-cols-3 ${className}`}>
      {Array.from({ length: count }).map((_, index) => (
        <motion.div
          key={index}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: index * 0.1 }}
          className="h-64 rounded-2xl bg-gradient-to-br from-gray-800 to-gray-700 relative overflow-hidden"
        >
          {/* Shimmer effect */}
          <div className="absolute inset-0 -translate-x-full animate-[shimmer_2s_infinite] bg-gradient-to-r from-transparent via-white/10 to-transparent" />

          {/* Content placeholders */}
          <div className="p-6 h-full flex flex-col justify-between">
            <div>
              {/* Title placeholder */}
              <div className="h-4 bg-gray-600 rounded mb-3 w-3/4 animate-pulse" />
              <div className="h-4 bg-gray-600 rounded mb-3 w-1/2 animate-pulse" />

              {/* Description placeholder */}
              <div className="space-y-2 mt-4">
                <div className="h-3 bg-gray-700 rounded w-full animate-pulse" />
                <div className="h-3 bg-gray-700 rounded w-2/3 animate-pulse" />
              </div>
            </div>

            <div className="flex items-center justify-between">
              {/* Date and comments placeholder */}
              <div className="flex gap-3">
                <div className="h-3 bg-gray-700 rounded w-16 animate-pulse" />
                <div className="h-3 bg-gray-700 rounded w-20 animate-pulse" />
              </div>
            </div>

            {/* Tags placeholder */}
            <div className="flex gap-2 mt-2">
              <div className="h-5 bg-gray-700 rounded-full w-16 animate-pulse" />
              <div className="h-5 bg-gray-700 rounded-full w-12 animate-pulse" />
            </div>
          </div>

          {/* Image placeholder */}
          <div className="absolute top-4 right-4 w-12 h-12 bg-gray-600 rounded-lg animate-pulse" />
        </motion.div>
      ))}
    </div>
  )
}

export function FullPageLoading() {
  return (
    <div className="min-h-screen bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Number.POSITIVE_INFINITY, ease: "linear" }}
          className="w-12 h-12 border-4 border-purple-500 border-t-transparent rounded-full mx-auto mb-4"
        />
        <motion.h2
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5 }}
          className="text-2xl font-bold text-white mb-2"
        >
          Starting ShipsEngine
        </motion.h2>
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-gray-400"
        >
          Fetching the latest marine engineering insights...
        </motion.p>
      </div>
    </div>
  )
}
