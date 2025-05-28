"use client"

import { motion, useReducedMotion } from "framer-motion"

export function SlideUp({ children, className, delay = 0, ...props }) {
  const shouldReduceMotion = useReducedMotion()

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: shouldReduceMotion ? 0 : 100 }}
      whileInView={{ opacity: 1, y: 0 }}
      transition={{
        duration: 0.8,
        ease: [0.21, 0.47, 0.32, 0.98],
        delay,
      }}
      viewport={{ once: true, margin: "0px 0px -200px" }}
      {...props}
    >
      {children}
    </motion.div>
  )
}
