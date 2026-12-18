"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { ScrollTrigger } from "gsap/ScrollTrigger"
import { useLocale } from "next-intl"
import { useEffect } from "react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { useMotionTier } from "@/hooks/use-motion-tier"

gsap.registerPlugin(useGSAP, ScrollTrigger)

const TOGGLE = "play none none none"

/**
 * Declarative cinematic scroll & pointer choreography across the site:
 * - data-reveal="title"  → masked words rise with editorial restraint
 * - data-reveal="up"     → fade + rise
 * - data-reveal="words"  → words brighten in sequence; nested data-reveal="marker" sweeps
 * - data-count="4"       → number counts up (keeps zero padding)
 * - data-reveal="draw"   → horizontal rule draws from the left
 * - data-reveal-group    → direct children stagger (data-reveal-group="clip" wipes)
 * - data-parallax="0.08" → subtle scrubbed vertical depth layer (desktop full tier)
 * - data-magnetic        → subtle pointer pull on flagship controls
 * - data-spotlight       → radial pointer border/surface illumination (--mx, --my)
 */
export function PageMotion() {
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const compact = useMediaQuery("(width < 64rem)")
  const finePointer = useMediaQuery("(pointer: fine)")
  const locale = useLocale()
  const lite = useMotionTier() === "lite"

  useEffect(() => {
    const sections = document.querySelectorAll<HTMLElement>("section")
    if (sections.length === 0) return
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const section = entry.target as HTMLElement
          if (entry.isIntersecting) delete section.dataset.offscreen
          else section.dataset.offscreen = "true"
        }
      },
      { rootMargin: "10% 0px" }
    )
    sections.forEach((section) => observer.observe(section))
    return () => {
      observer.disconnect()
      sections.forEach((section) => delete section.dataset.offscreen)
    }
  }, [locale])

  // Pointer-driven spotlight illumination + magnetic buttons (fine pointer, full tier)
  useEffect(() => {
    if (reducedMotion || lite || compact || !finePointer) return

    const cleanups: Array<() => void> = []

    const spotlightEls = document.querySelectorAll<HTMLElement>("[data-spotlight]")
    spotlightEls.forEach((el) => {
      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect()
        el.style.setProperty("--mx", `${event.clientX - rect.left}px`)
        el.style.setProperty("--my", `${event.clientY - rect.top}px`)
      }
      el.addEventListener("pointermove", onMove, { passive: true })
      cleanups.push(() => el.removeEventListener("pointermove", onMove))
    })

    const magneticEls = document.querySelectorAll<HTMLElement>("[data-magnetic]")
    magneticEls.forEach((el) => {
      const strength = Number(el.dataset.magneticStrength ?? 0.24)
      const moveX = gsap.quickTo(el, "x", { duration: 0.45, ease: "power3.out" })
      const moveY = gsap.quickTo(el, "y", { duration: 0.45, ease: "power3.out" })

      const onMove = (event: PointerEvent) => {
        const rect = el.getBoundingClientRect()
        const dx = event.clientX - (rect.left + rect.width / 2)
        const dy = event.clientY - (rect.top + rect.height / 2)
        moveX(gsap.utils.clamp(-14, 14, dx * strength))
        moveY(gsap.utils.clamp(-10, 10, dy * strength))
      }

      const onLeave = () => {
        moveX(0)
        moveY(0)
      }

      el.addEventListener("pointermove", onMove, { passive: true })
      el.addEventListener("pointerleave", onLeave)
      cleanups.push(() => {
        el.removeEventListener("pointermove", onMove)
        el.removeEventListener("pointerleave", onLeave)
        gsap.set(el, { clearProps: "x,y" })
      })
    })

    return () => {
      cleanups.forEach((fn) => fn())
    }
  }, [reducedMotion, lite, compact, finePointer, locale])

  useGSAP(
    () => {
      if (reducedMotion || compact) {
        // Reverting a GSAP timeline does not restore textContent written by onUpdate.
        document.querySelectorAll<HTMLElement>("[data-count]").forEach((el) => {
          el.textContent = el.dataset.count!.padStart(2, "0")
        })
        if (reducedMotion) return

        // A tab change can move later sections by hundreds of pixels. Keep
        // controls visible and animate headings only when they actually enter.
        const animations = new Set<Animation>()
        const observer = new IntersectionObserver((entries) => {
          for (const entry of entries) {
            if (!entry.isIntersecting) continue
            observer.unobserve(entry.target)
            const animation = entry.target.animate(
              [{ opacity: 0.6, transform: "translateY(12px)" }, { opacity: 1, transform: "none" }],
              { duration: 380, easing: "cubic-bezier(0.16,1,0.3,1)" }
            )
            animations.add(animation)
            animation.onfinish = () => animations.delete(animation)
          }
        })
        document.querySelectorAll("[data-reveal='title']").forEach((title) => observer.observe(title))
        return () => {
          observer.disconnect()
          animations.forEach((animation) => animation.cancel())
        }
      }

      gsap.utils.toArray<HTMLElement>("[data-reveal='title']").forEach((el) => {
        if (lite) {
          gsap.from(el, {
            y: 24,
            autoAlpha: 0,
            duration: 0.6,
            ease: "power3.out",
            scrollTrigger: { trigger: el, start: "top 88%", toggleActions: TOGGLE },
          })
          return
        }
        gsap.from(el.querySelectorAll("[data-word]"), {
          yPercent: 112,
          rotate: 3.5,
          autoAlpha: 0,
          duration: 1.0,
          ease: "power4.out",
          stagger: 0.05,
          scrollTrigger: { trigger: el, start: "top 88%", toggleActions: TOGGLE },
        })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal='words']").forEach((el) => {
        const trigger = { trigger: el, start: "top 85%", toggleActions: TOGGLE }
        if (lite) {
          gsap.from(el, { autoAlpha: 0, duration: 0.5, ease: "power2.out", scrollTrigger: trigger })
          return
        }
        gsap.from(el.querySelectorAll("[data-word]"), {
          opacity: 0.14,
          y: 12,
          duration: 0.65,
          ease: "power3.out",
          stagger: 0.032,
          scrollTrigger: trigger,
        })
        el.querySelectorAll<HTMLElement>("[data-reveal='marker']").forEach((marker) => {
          gsap.from(marker, {
            backgroundSize: "0% 100%",
            duration: 0.95,
            ease: "expo.inOut",
            delay: 0.45,
            scrollTrigger: trigger,
          })
        })
      })

      gsap.utils.toArray<HTMLElement>("[data-count]").forEach((el) => {
        const target = Number(el.dataset.count)
        if (!Number.isFinite(target) || target <= 0) return
        const digits = el.textContent?.trim().length ?? 2
        const counter = { value: 0 }
        gsap.to(counter, {
          value: target,
          duration: 1.25,
          ease: "power3.out",
          snap: { value: 1 },
          onUpdate: () => {
            el.textContent = String(counter.value).padStart(digits, "0")
          },
          scrollTrigger: { trigger: el, start: "top 92%", toggleActions: TOGGLE },
        })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal='up']").forEach((el) => {
        gsap.from(el, {
          y: 26,
          autoAlpha: 0,
          duration: 0.85,
          ease: "power3.out",
          delay: Number(el.dataset.revealDelay ?? 0),
          scrollTrigger: { trigger: el, start: "top 92%", toggleActions: TOGGLE },
        })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal='draw']").forEach((el) => {
        gsap.from(el, {
          scaleX: 0,
          transformOrigin: "left center",
          duration: 1.05,
          ease: "expo.inOut",
          scrollTrigger: { trigger: el, start: "top 95%", toggleActions: TOGGLE },
        })
      })

      gsap.utils.toArray<HTMLElement>("[data-reveal-group]").forEach((group) => {
        const items = Array.from(group.children) as HTMLElement[]
        if (items.length === 0) return
        const wipe = !lite && group.dataset.revealGroup === "clip"

        gsap.fromTo(
          items,
          wipe
            ? { clipPath: "inset(0% 0% 100% 0%)", y: 32, autoAlpha: 0 }
            : { y: 28, autoAlpha: 0 },
          {
            ...(wipe ? { clipPath: "inset(0% 0% 0% 0%)", clearProps: "clipPath" } : {}),
            y: 0,
            autoAlpha: 1,
            duration: wipe ? 0.95 : 0.72,
            ease: wipe ? "expo.out" : "power3.out",
            stagger: Number(group.dataset.revealStagger ?? 0.075),
            scrollTrigger: { trigger: group, start: "top 90%", toggleActions: TOGGLE },
          }
        )
      })

      if (lite) {
        document.fonts?.ready.then(() => ScrollTrigger.refresh())
        return
      }

      const mm = gsap.matchMedia()
      mm.add("(min-width: 1024px)", () => {
        gsap.utils.toArray<HTMLElement>("[data-parallax]").forEach((el) => {
          const factor = Number(el.dataset.parallax || 0.06)
          gsap.fromTo(
            el,
            { yPercent: factor * -100 },
            {
              yPercent: factor * 100,
              ease: "none",
              scrollTrigger: {
                trigger: el,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.9,
                invalidateOnRefresh: true,
              },
            }
          )
        })
      })

      document.fonts?.ready.then(() => ScrollTrigger.refresh())
    },
    { dependencies: [reducedMotion, locale, lite, compact], revertOnUpdate: true }
  )

  return null
}
