'use client'
import { useEffect, useRef } from 'react'
import { useReducedMotion } from 'framer-motion'

// Floating orb that tracks mouse with parallax depth layers
export function ParallaxBackground() {
  const containerRef = useRef<HTMLDivElement>(null)
  const orb1Ref = useRef<HTMLDivElement>(null)
  const orb2Ref = useRef<HTMLDivElement>(null)
  const orb3Ref = useRef<HTMLDivElement>(null)
  const shouldReduce = useReducedMotion()

  useEffect(() => {
    if (shouldReduce) return

    let rafId: number
    let targetX = 0, targetY = 0
    let currentX = 0, currentY = 0

    function onMouseMove(e: MouseEvent) {
      const w = window.innerWidth
      const h = window.innerHeight
      // Normalize -1 to 1 from center
      targetX = (e.clientX / w - 0.5) * 2
      targetY = (e.clientY / h - 0.5) * 2
    }

    function animate() {
      // Lerp for smooth lag
      currentX += (targetX - currentX) * 0.06
      currentY += (targetY - currentY) * 0.06

      if (orb1Ref.current) {
        orb1Ref.current.style.transform =
          `translate3d(${currentX * 32}px, ${currentY * 20}px, 0)`
      }
      if (orb2Ref.current) {
        orb2Ref.current.style.transform =
          `translate3d(${currentX * -22}px, ${currentY * -28}px, 0)`
      }
      if (orb3Ref.current) {
        orb3Ref.current.style.transform =
          `translate3d(${currentX * 14}px, ${currentY * 36}px, 0)`
      }

      rafId = requestAnimationFrame(animate)
    }

    window.addEventListener('mousemove', onMouseMove)
    rafId = requestAnimationFrame(animate)

    return () => {
      window.removeEventListener('mousemove', onMouseMove)
      cancelAnimationFrame(rafId)
    }
  }, [shouldReduce])

  return (
    <div ref={containerRef} className="fixed inset-0 overflow-hidden pointer-events-none -z-10">
      {/* Deep background gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-blue-950 to-slate-900 dark:from-slate-950 dark:via-blue-950 dark:to-slate-900" />

      {/* Orb 1 — large primary blue, top-left */}
      <div
        ref={orb1Ref}
        className="absolute -top-32 -left-32 w-[600px] h-[600px] rounded-full will-change-transform"
        style={{
          background: 'radial-gradient(circle, rgba(59,130,246,0.25) 0%, rgba(59,130,246,0.08) 50%, transparent 70%)',
          filter: 'blur(40px)',
        }}
      />

      {/* Orb 2 — medium indigo, bottom-right */}
      <div
        ref={orb2Ref}
        className="absolute -bottom-20 -right-20 w-[480px] h-[480px] rounded-full will-change-transform"
        style={{
          background: 'radial-gradient(circle, rgba(99,102,241,0.22) 0%, rgba(99,102,241,0.07) 50%, transparent 70%)',
          filter: 'blur(50px)',
        }}
      />

      {/* Orb 3 — small cyan accent, center */}
      <div
        ref={orb3Ref}
        className="absolute top-1/3 left-1/2 -translate-x-1/2 w-[300px] h-[300px] rounded-full will-change-transform"
        style={{
          background: 'radial-gradient(circle, rgba(34,211,238,0.12) 0%, transparent 70%)',
          filter: 'blur(60px)',
        }}
      />

      {/* Subtle grid overlay */}
      <div
        className="absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage: `linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px),
                            linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />
    </div>
  )
}
