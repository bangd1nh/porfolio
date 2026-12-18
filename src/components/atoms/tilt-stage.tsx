"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { useRef } from "react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { useMotionTier } from "@/hooks/use-motion-tier"
import { cn } from "@/lib/utils"

gsap.registerPlugin(useGSAP)

type TiltStageProps = {
  children: React.ReactNode
  className?: string
  maxTilt?: number
}

/**
 * Lightweight 3D perspective tilt + specular glare wrapper for studio stages.
 * Automatically disabled on touch devices, `lite` tier, and reduced motion.
 */
export function TiltStage({
  children,
  className,
  maxTilt = 7,
}: TiltStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const finePointer = useMediaQuery("(pointer: fine)")
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const lite = useMotionTier() === "lite"
  const active = finePointer && !reducedMotion && !lite

  useGSAP(
    () => {
      const node = stageRef.current
      if (!node || !active) return

      gsap.set(node, { transformPerspective: 1000 })
      const rotX = gsap.quickTo(node, "rotationX", {
        duration: 0.55,
        ease: "power3.out",
      })
      const rotY = gsap.quickTo(node, "rotationY", {
        duration: 0.55,
        ease: "power3.out",
      })

      const onMove = (event: PointerEvent) => {
        const rect = node.getBoundingClientRect()
        const nx = (event.clientX - rect.left) / Math.max(1, rect.width) - 0.5
        const ny = (event.clientY - rect.top) / Math.max(1, rect.height) - 0.5
        rotY(nx * maxTilt * 2)
        rotX(-ny * maxTilt * 1.4)
        node.style.setProperty("--mx", `${(nx + 0.5) * 100}%`)
        node.style.setProperty("--my", `${(ny + 0.5) * 100}%`)
      }

      const onLeave = () => {
        rotX(0)
        rotY(0)
      }

      node.addEventListener("pointermove", onMove, { passive: true })
      node.addEventListener("pointerleave", onLeave)
      return () => {
        node.removeEventListener("pointermove", onMove)
        node.removeEventListener("pointerleave", onLeave)
      }
    },
    { dependencies: [active, maxTilt], revertOnUpdate: true }
  )

  return (
    <div
      ref={stageRef}
      className={cn("transform-gpu will-change-transform", className)}
    >
      {children}
    </div>
  )
}
