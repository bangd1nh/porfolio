"use client"

import { useEffect, useRef, useState } from "react"

import { DotSpotlightBackground } from "@/components/atoms/dot-spotlight-background"
import { useGlobalLoader } from "@/components/providers/global-loader"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useMotionTier } from "@/hooks/use-motion-tier"
import type { CinematicWorldEngine } from "@/lib/three/world-engine"
import { cn } from "@/lib/utils"

/**
 * Persistent full-viewport Three.js WebGL stage.
 * Automatically yields to the static architectural spotlight grid when:
 * - `prefers-reduced-motion: reduce` is active
 * - `data-motion="lite"` (data saver, missing WebGL 2 or explicit opt-out)
 * - WebGL fails or loses context
 */
export function CinematicWorld({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const { introReady } = useGlobalLoader()
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const lite = useMotionTier() === "lite"
  const [ready, setReady] = useState(false)
  const [failed, setFailed] = useState(false)

  const enableWebGL = introReady && !reducedMotion && !lite && !failed

  useEffect(() => {
    if (!enableWebGL) return
    const canvas = canvasRef.current
    if (!canvas) return

    let cancelled = false
    let engine: CinematicWorldEngine | null = null
    const fallback = () => {
      if (!cancelled) setFailed(true)
    }

    // Keep shader compilation off the boot path, even when the chunk is cached.
    const timer = window.setTimeout(() => {
      import("@/lib/three/world-engine")
        .then(({ CinematicWorldEngine }) => {
          if (cancelled) return
          engine = new CinematicWorldEngine(canvas, {
            onFirstFrame: () => {
              if (!cancelled) setReady(true)
            },
            onContextLost: fallback,
          })
        })
        .catch(fallback)
    }, 520)

    return () => {
      cancelled = true
      window.clearTimeout(timer)
      engine?.destroy()
      setReady(false)
    }
  }, [enableWebGL])

  return (
    <div
      aria-hidden
      data-world-ready={enableWebGL && ready ? "" : undefined}
      className={cn(
        "pointer-events-none fixed inset-0 z-0 overflow-hidden print:hidden",
        className
      )}
    >
      {/* Always-available architectural spotlight backdrop (instant first paint + fallback) */}
      <DotSpotlightBackground
        className={cn(
          "transition-opacity duration-700",
          enableWebGL && ready ? "opacity-0" : "opacity-100"
        )}
      />

      {enableWebGL ? (
        <canvas
          ref={canvasRef}
          className={cn(
            "block size-full transition-opacity duration-700 ease-out",
            ready ? "opacity-(--scene-opacity)" : "opacity-0"
          )}
        />
      ) : null}

      {/* Subtle architectural readability scrim over 3D geometry */}
      <div className="cinematic-scrim pointer-events-none absolute inset-0" />
    </div>
  )
}
