'use client'
import { useRef, useCallback } from 'react'
import { motion, useMotionValue, useTransform, useSpring, useReducedMotion } from 'framer-motion'

interface TiltCardProps {
  children: React.ReactNode
  className?: string
  intensity?: number  // 1–20, default 10
}

export function TiltCard({ children, className = '', intensity = 10 }: TiltCardProps) {
  const ref = useRef<HTMLDivElement>(null)
  const shouldReduce = useReducedMotion()

  const rawX = useMotionValue(0)
  const rawY = useMotionValue(0)
  const glareX = useMotionValue(50)
  const glareY = useMotionValue(50)

  // Spring-damped rotation — feels weighty, not snappy
  const rotateX = useSpring(useTransform(rawY, [-0.5, 0.5], [intensity, -intensity]), {
    stiffness: 200, damping: 28,
  })
  const rotateY = useSpring(useTransform(rawX, [-0.5, 0.5], [-intensity, intensity]), {
    stiffness: 200, damping: 28,
  })
  const scale = useSpring(1, { stiffness: 300, damping: 25 })

  // Specular glare opacity follows mouse
  const glareOpacity = useSpring(0, { stiffness: 200, damping: 30 })

  const handleMouseMove = useCallback((e: React.MouseEvent<HTMLDivElement>) => {
    if (shouldReduce || !ref.current) return
    const rect = ref.current.getBoundingClientRect()
    const x = (e.clientX - rect.left) / rect.width - 0.5   // -0.5 to 0.5
    const y = (e.clientY - rect.top) / rect.height - 0.5

    rawX.set(x)
    rawY.set(y)

    // Glare position in % for CSS
    glareX.set(((e.clientX - rect.left) / rect.width) * 100)
    glareY.set(((e.clientY - rect.top) / rect.height) * 100)
  }, [shouldReduce, rawX, rawY, glareX, glareY])

  const handleMouseEnter = useCallback(() => {
    if (shouldReduce) return
    scale.set(1.025)
    glareOpacity.set(0.12)
  }, [shouldReduce, scale, glareOpacity])

  const handleMouseLeave = useCallback(() => {
    if (shouldReduce) return
    rawX.set(0)
    rawY.set(0)
    scale.set(1)
    glareOpacity.set(0)
  }, [shouldReduce, rawX, rawY, scale, glareOpacity])

  if (shouldReduce) {
    return <div className={className}>{children}</div>
  }

  return (
    <motion.div
      ref={ref}
      className={`relative ${className}`}
      style={{
        rotateX,
        rotateY,
        scale,
        transformStyle: 'preserve-3d',
        perspective: 800,
      }}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {children}

      {/* Specular glare overlay */}
      <motion.div
        className="absolute inset-0 rounded-lg pointer-events-none overflow-hidden"
        style={{ opacity: glareOpacity }}
      >
        <motion.div
          className="absolute w-[200%] h-[200%] -translate-x-1/2 -translate-y-1/2"
          style={{
            left: glareX.get() + '%',
            top: glareY.get() + '%',
            background: 'radial-gradient(circle at center, rgba(255,255,255,0.5) 0%, transparent 60%)',
          }}
        />
      </motion.div>
    </motion.div>
  )
}
