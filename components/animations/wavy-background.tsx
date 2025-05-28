"use client"

import { useEffect, useRef } from "react"
import { cn } from "@/lib/utils"

export function WavyBackground({ className }) {
  const canvasRef = useRef(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return

    const ctx = canvas.getContext("2d")
    let animationFrameId
    let time = 0

    const resize = () => {
      canvas.width = canvas.offsetWidth
      canvas.height = canvas.offsetHeight
    }

    const animate = () => {
      time += 0.005
      ctx.clearRect(0, 0, canvas.width, canvas.height)

      // Create gradient background with bright sky colors
      const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height)
      gradient.addColorStop(0, "rgba(125, 211, 252, 0.1)")  // bright sky-300
      gradient.addColorStop(1, "rgba(224, 242, 254, 0.05)") // light sky-100
      ctx.fillStyle = gradient
      ctx.fillRect(0, 0, canvas.width, canvas.height)

      // Enhanced drawWave function with optional waveHeight parameter
      const drawWave = (amplitude, wavelength, color, offsetY, speed, waveHeight = 1) => {
        ctx.beginPath()
        ctx.moveTo(0, canvas.height / 2)

        for (let x = 0; x < canvas.width; x++) {
          // Combine sine waves for more organic shape
          const baseY = Math.sin(x / wavelength + time * speed) * amplitude
          const detailY = Math.sin(x / (wavelength * 0.3) + time * speed * 1.7) * (amplitude * 0.3)
          const y = (baseY + detailY * waveHeight) + canvas.height / 2 + offsetY
          ctx.lineTo(x, y)
        }

        ctx.lineTo(canvas.width, canvas.height)
        ctx.lineTo(0, canvas.height)
        ctx.closePath()
        ctx.fillStyle = color
        ctx.fill()
      }

      // Draw multiple waves with bright sky colors - now 4 layers
      drawWave(25, 120, "rgba(56, 189, 248, 0.12)", 80, 0.8, 0.7)   // Deep background wave
      drawWave(20, 100, "rgba(56, 189, 248, 0.15)", 100, 1)         // Primary wave
      drawWave(15, 80, "rgba(125, 211, 252, 0.1)", 130, 1.5)        // Secondary wave
      drawWave(10, 60, "rgba(186, 230, 253, 0.08)", 150, 2)         // Surface ripple
      drawWave(8, 40, "rgba(224, 242, 254, 0.05)", 170, 2.5, 0.5)   // New: fine surface detail

      animationFrameId = requestAnimationFrame(animate)
    }

    window.addEventListener("resize", resize)
    resize()
    animate()

    return () => {
      window.removeEventListener("resize", resize)
      cancelAnimationFrame(animationFrameId)
    }
  }, [])

  return <canvas ref={canvasRef} className={cn("absolute inset-0 h-full w-full", className)} aria-hidden="true" />
}
