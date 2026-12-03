"use client"

import { useEffect, useRef } from "react"
import { Crosshair, MousePointer2, TextCursor } from "lucide-react"

import { useMediaQuery } from "@/hooks/use-media-query"
import { useMotionTier } from "@/hooks/use-motion-tier"

const scenes = [
  ["profile", "h2", "[data-reveal-group]", "dl"],
  ["projects", "h2", "ol", "article"],
  ["stack", "h2", "article", "article:nth-of-type(2)"],
  ["contact", "h2", "aside", "article"],
] as const

const tools = [TextCursor, Crosshair, MousePointer2]
const clamp = (value: number) => Math.min(1, Math.max(0, value))

export function ScrollSwarm() {
  const overlay = useRef<HTMLDivElement>(null)
  const desktop = useMediaQuery("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
  const tier = useMotionTier()

  useEffect(() => {
    const layer = overlay.current
    if (!desktop || tier === "lite" || !layer) return
    const cursors = Array.from(layer.querySelectorAll<HTMLElement>("[data-scroll-tool]"))
    const guides = Array.from(layer.querySelectorAll<HTMLElement>("[data-scroll-guide]"))
    const pending = scenes.flatMap(([id, ...selectors]) => {
      const section = document.getElementById(id)
      if (!section || section.getBoundingClientRect().top <= 0) return []
      const targets = selectors.map(selector => section.querySelector<HTMLElement>(selector))
      const words = Array.from(targets[0]?.querySelectorAll<HTMLElement>("[data-word]") ?? [])
      return [{ section, targets, words, progress: 0 }]
    })
    let frame = 0
    let last = 0

    function clear(scene: typeof pending[number]) {
      scene.words.forEach(word => word.style.removeProperty("mask-image"))
      for (const target of scene.targets) {
        target?.style.removeProperty("mask-image")
        target?.style.removeProperty("translate")
        target?.style.removeProperty("mask-size")
        target?.style.removeProperty("mask-repeat")
      }
    }

    function paint(now: number) {
      const dt = Math.min(64, now - last)
      last = now
      frame = 0
      ;[...cursors, ...guides].forEach(node => { node.style.opacity = "0" })
      for (const scene of pending) {
        if (scene.progress === 1) continue
        const rect = scene.section.getBoundingClientRect()
        const entered = rect.top < innerHeight * 0.78
        if (rect.bottom <= 0 || scene.section.contains(document.activeElement)) {
          scene.progress = 1
          clear(scene)
          continue
        }
        if (!entered && scene.progress === 0) {
          clear(scene)
          continue
        }
        // Entering the viewport starts a complete action, even if scrolling stops.
        scene.progress = Math.min(1, scene.progress + dt / 1050)
        if (scene.progress === 1) {
          clear(scene)
          continue
        }
        scene.targets.forEach((target, index) => {
          if (!target) return
          const p = clamp((scene.progress - index * 0.11) / 0.75)
          if (p === 1) {
            if (index === 0) scene.words.forEach(word => word.style.removeProperty("mask-image"))
            target.style.removeProperty("mask-image")
            target.style.removeProperty("translate")
            target.style.removeProperty("mask-size")
            target.style.removeProperty("mask-repeat")
            return
          }
          const bounds = target.getBoundingClientRect()
          let { left, top, width, height } = bounds
          let x = left
          let y = top
          if (index === 0) {
            // The heading block spans its grid column. Follow the actual words.
            const words = scene.words
            if (!words.length) return
            const position = p * words.length
            const word = words[Math.min(words.length - 1, Math.floor(position))]
            const glyph = word.getBoundingClientRect()
            x = glyph.left + glyph.width * (position % 1)
            y = glyph.top + glyph.height / 2
            words.forEach((element, wordIndex) => {
              const percent = clamp(position - wordIndex) * 100
              element.style.maskImage = percent === 100 ? "" : `linear-gradient(to right, black ${percent}%, transparent ${percent}%)`
            })
            left = glyph.left
            top = glyph.top
            width = x - left
            height = glyph.height
          } else if (index === 1) {
            width *= p
            height *= p
            x += width
            y += height
            target.style.maskImage = `linear-gradient(black,black)`
            target.style.maskSize = `${p * 100}% ${p * 100}%`
            target.style.maskRepeat = "no-repeat"
          } else {
            // Move the actual card and its selection together during placement.
            const shift = 36 * (1 - p) ** 2
            const oldShift = parseFloat(target.style.translate) || 0
            left += shift - oldShift
            target.style.translate = `${shift}px 0`
            x = left + 14
            y = top + 12
          }
          const guide = guides[index]
          guide.style.transform = `translate3d(${left}px, ${top}px, 0)`
          guide.style.width = `${width}px`
          guide.style.height = `${height}px`
          guide.style.opacity = String(Math.min(0.8, p * 9, (1 - p) * 9))
          const cursor = cursors[index]
          cursor.style.transform = `translate3d(${x}px, ${y}px, 0)`
          cursor.style.opacity = String(Math.min(1, p * 12, (1 - p) * 12))
        })
        if (!frame) frame = requestAnimationFrame(paint)
      }
    }

    function schedule() {
      if (frame) return
      last = performance.now() - 16
      frame = requestAnimationFrame(paint)
    }
    schedule()
    window.addEventListener("scroll", schedule, true)
    window.addEventListener("resize", schedule)
    document.addEventListener("focusin", schedule)
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", schedule, true)
      window.removeEventListener("resize", schedule)
      document.removeEventListener("focusin", schedule)
      pending.forEach(clear)
      ;[...cursors, ...guides].forEach(node => { node.style.opacity = "0" })
    }
  }, [desktop, tier])

  return (
    <div ref={overlay} aria-hidden="true" className="pointer-events-none fixed inset-0 z-40 overflow-hidden">
      {tools.map((Icon, index) => (
        <span key={index}>
          <span data-scroll-guide className={`absolute top-0 left-0 border opacity-0 ${["border-sky-500", "border-amber-500", "border-violet-500"][index]}`} />
          <span data-scroll-tool className="absolute top-0 left-0 opacity-0">
          <Icon size={19} className={["-translate-x-1/2 -translate-y-1/2 text-sky-600", "-translate-x-1/2 -translate-y-1/2 text-amber-600", "fill-violet-600 stroke-white"][index]} />
          </span>
        </span>
      ))}
    </div>
  )
}
