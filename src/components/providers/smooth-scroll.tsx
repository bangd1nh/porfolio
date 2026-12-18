"use client"

import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import Lenis from "lenis"
import { useEffect } from "react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { useMotionTier } from "@/hooks/use-motion-tier"
import { setLenisInstance } from "@/lib/lenis-scroll"
import { scrollToHashSection } from "@/lib/scroll-to-section"

gsap.registerPlugin(ScrollTrigger)

/**
 * Single smooth-scroll owner (Lenis) synced to GSAP's ticker & ScrollTrigger.
 * Bypassed cleanly under `prefers-reduced-motion: reduce` and `lite` motion tier.
 */
export function SmoothScrollProvider({
  children,
}: {
  children: React.ReactNode
}) {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const lite = useMotionTier() === "lite"

  // Native fragment clicks can leave history entries without the App Router state.
  // Route plain section links through the same helper as the dock on every tier.
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.altKey ||
        event.ctrlKey ||
        event.shiftKey ||
        !(event.target instanceof Element)
      ) return

      const link = event.target.closest<HTMLAnchorElement>('a[href^="#"]')
      if (!link || link.target || link.hasAttribute("download")) return
      if (scrollToHashSection(link.hash, event.detail !== 0, "push")) {
        event.preventDefault()
      }
    }
    window.addEventListener("click", onClick)
    return () => window.removeEventListener("click", onClick)
  }, [])

  useEffect(() => {
    if (reducedMotion || lite) {
      setLenisInstance(null)
      return
    }

    const lenis = new Lenis({
      lerp: 0.085,
      smoothWheel: true,
      wheelMultiplier: 0.92,
      touchMultiplier: 1.4,
      anchors: false,
    })

    setLenisInstance(lenis)
    lenis.on("scroll", ScrollTrigger.update)

    const update = (time: number) => {
      lenis.raf(time * 1000)
    }

    gsap.ticker.add(update)
    gsap.ticker.lagSmoothing(0)

    const refresh = () => ScrollTrigger.refresh()
    window.addEventListener("load", refresh)
    document.fonts?.ready.then(refresh)

    return () => {
      window.removeEventListener("load", refresh)
      gsap.ticker.remove(update)
      lenis.off("scroll", ScrollTrigger.update)
      lenis.destroy()
      setLenisInstance(null)
    }
  }, [reducedMotion, lite])

  return <>{children}</>
}
