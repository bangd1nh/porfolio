"use client"

import { useGSAP } from "@gsap/react"
import gsap from "gsap"
import { Crosshair, MousePointer2, TextCursor } from "lucide-react"
import { useRef } from "react"

import { useGlobalLoader } from "@/components/providers/global-loader"
import { useMediaQuery } from "@/hooks/use-media-query"
import { useMotionTier } from "@/hooks/use-motion-tier"
import { getSessionValue, setSessionValue } from "@/lib/portfolio-loader-state"
import { cn } from "@/lib/utils"

gsap.registerPlugin(useGSAP)

const SESSION_KEY = "portfolio:hero-swarm-seen"
const POINTERS = ["code", "name", "card"] as const

export function HeroSwarm({ children, className }: { children: React.ReactNode; className?: string }) {
  const rootRef = useRef<HTMLDivElement>(null)
  const { introReady } = useGlobalLoader()
  const canPlay = useMediaQuery("(min-width: 1024px) and (pointer: fine) and (prefers-reduced-motion: no-preference)")
  const lite = useMotionTier() === "lite"

  useGSAP(
    () => {
      const root = rootRef.current
      if (!root || !introReady || !canPlay || lite || getSessionValue(SESSION_KEY)) return
      if (window.location.hash && window.location.hash !== "#about") return

      const code = root.querySelector<HTMLElement>("[data-swarm-code]")
      const name = root.querySelector<HTMLElement>("[data-swarm-name]")
      const card = root.querySelector<HTMLElement>("[data-swarm-card]")
      const [codePointer, namePointer, cardPointer] = root.querySelectorAll<HTMLElement>(".hero-swarm-pointer")
      const [codeBox, nameBox, cardBox] = root.querySelectorAll<HTMLElement>(".hero-swarm-selection")
      if (!code || !name || !card || !codePointer || !namePointer || !cardPointer || !codeBox || !nameBox || !cardBox) return

      const heroRect = root.getBoundingClientRect()
      if (heroRect.top < -window.innerHeight / 3 || heroRect.top >= window.innerHeight) return

      const locate = (target: HTMLElement) => {
        const { left, top, width, height } = target.getBoundingClientRect()
        return { x: left - heroRect.left, y: top - heroRect.top, width, height }
      }
      const editor = locate(code)
      const identity = locate(name)
      const github = locate(card)
      const origin = { x: editor.x - 32, y: editor.y + 42 }
      const nameTipY = identity.y + identity.height / 2
      const cardOffset = { x: -58, y: 30 }
      const codeLines = code.querySelectorAll(".code-line")
      const accessories = root.querySelectorAll("[data-swarm-accessory]")
      const pointers = [codePointer, namePointer, cardPointer]
      const selections = [codeBox, nameBox, cardBox]
      const typingEase = `steps(${Math.max(1, name.textContent?.length ?? 1)})`
      const listeners = new AbortController()

      const dimensions = ({ width, height }: { width: number; height: number }) =>
        `${Math.round(width)} × ${Math.round(height)}`

      const endIntro = () => {
        root.removeAttribute("data-swarm-active")
        listeners.abort()
      }

      root.setAttribute("data-swarm-active", "")
      gsap.set([code, ...codeLines, card, ...accessories], { opacity: 0 })
      gsap.set(name, { clipPath: "inset(-2px 100% -2px -2px)" })
      gsap.set(card, cardOffset)
      gsap.set(codePointer, { x: origin.x, y: origin.y - 18, rotation: 78 })
      gsap.set(namePointer, { x: origin.x - 22, y: origin.y + 16, rotation: -23 })
      gsap.set(cardPointer, { x: origin.x + 26, y: origin.y + 20, rotation: 128 })
      gsap.set(codeBox, { x: editor.x, y: editor.y, width: 3, height: 3 })
      gsap.set(nameBox, { x: identity.x - 3, y: identity.y - 2, width: identity.width + 6, height: identity.height + 4 })
      gsap.set(cardBox, { x: github.x + cardOffset.x, y: github.y + cardOffset.y, width: github.width, height: github.height })

      const intro = gsap.timeline({
        defaults: { ease: "power2.out" },
        onStart: () => setSessionValue(SESSION_KEY, "1"),
        onComplete: endIntro,
      })

      intro
        .to(pointers, { opacity: 1, duration: 0.09, stagger: 0.014 }, 0)
        // Pull out a selection, then snap the actual editor and its lines into it.
        .to(codePointer, { x: editor.x, y: editor.y, rotation: 0, duration: 0.14 }, 0)
        .set(codePointer, { attr: { "data-swarm-tool": "draw" } }, 0.14)
        .set(codeBox, { opacity: 1 }, 0.14)
        .to(codeBox, { width: editor.width, height: editor.height, ease: "power2.inOut", duration: 0.22 }, 0.14)
        .to(codePointer, { x: editor.x + editor.width, y: editor.y + editor.height, ease: "power2.inOut", duration: 0.22 }, 0.14)
        .to(code, { opacity: 1, duration: 0.13 }, 0.29)
        .to(codeLines, { opacity: 1, duration: 0.09, stagger: 0.021 }, 0.33)
        .set(codeBox, { attr: { "data-size": dimensions(editor) } }, 0.33)
        .set(codePointer, { attr: { "data-swarm-tool": "pointer" } }, 0.37)
        .to(codeBox, { opacity: 0, duration: 0.18 }, 0.47)
        .to(codePointer, { x: "+=48", y: "+=21", rotation: 12, opacity: 0, duration: 0.23 }, 0.48)
        // The second cursor hits the text baseline while the editor is drawing.
        .to(namePointer, { x: identity.x, y: nameTipY, rotation: 0, duration: 0.2, ease: "power2.inOut" }, 0.02)
        .set(namePointer, { attr: { "data-swarm-tool": "type" } }, 0.22)
        .to(nameBox, { opacity: 1, duration: 0.09 }, 0.22)
        .to(name, { clipPath: "inset(-2px 0% -2px -2px)", duration: 0.26, ease: typingEase }, 0.22)
        .to(namePointer, { x: identity.x + identity.width, duration: 0.26, ease: typingEase }, 0.22)
        .to(nameBox, { opacity: 0, duration: 0.15 }, 0.5)
        .set(namePointer, { attr: { "data-swarm-tool": "pointer" } }, 0.51)
        .to(namePointer, { x: "+=64", y: "-=34", rotation: 78, opacity: 0, duration: 0.21 }, 0.51)
        // Drag the selected card and its bounds together, then release it in place.
        .to(cardPointer, { x: github.x + cardOffset.x + 15, y: github.y + cardOffset.y + 12, rotation: 0, duration: 0.29, ease: "power2.inOut" }, 0.07)
        .set(cardBox, { attr: { "data-size": dimensions(github) } }, 0.36)
        .to(cardBox, { opacity: 1, duration: 0.09 }, 0.36)
        .to(card, { opacity: 1, duration: 0.14 }, 0.38)
        .to(card, { x: 0, y: 0, duration: 0.28, ease: "power3.inOut" }, 0.38)
        .to(cardBox, { x: github.x, y: github.y, duration: 0.28, ease: "power3.inOut" }, 0.38)
        .to(cardPointer, { x: github.x + 15, y: github.y + 12, duration: 0.28, ease: "power3.inOut" }, 0.38)
        .to(accessories, { opacity: 1, duration: 0.15, stagger: 0.022 }, 0.61)
        .to(cardBox, { opacity: 0, duration: 0.17 }, 0.66)
        .to(cardPointer, { x: "+=68", y: "-=37", rotation: 10, opacity: 0, duration: 0.23 }, 0.66)
        .set(name, { clearProps: "clipPath" })
        .set([card, ...pointers, ...selections], { clearProps: "opacity,transform,width,height" }, "<")
        .set([code, ...codeLines, ...accessories], { clearProps: "opacity" }, "<")

      intro.timeScale(0.8)
      const finish = () => intro.progress(1)
      root.addEventListener("focusin", finish, { signal: listeners.signal })
      window.addEventListener("resize", finish, { signal: listeners.signal })

      return endIntro
    },
    { scope: rootRef, dependencies: [introReady, canPlay, lite], revertOnUpdate: true }
  )

  return (
    <div ref={rootRef} data-hero-swarm className={cn("relative", className)}>
      {children}
      <div className="hero-swarm-pointers" aria-hidden="true">
        {POINTERS.map((pointer) => (
          <span key={pointer} data-swarm-task={pointer}>
            <span className="hero-swarm-selection" />
            <span className="hero-swarm-pointer">
              <MousePointer2 className="hero-swarm-arrow" size={24} strokeWidth={1.6} />
              {pointer === "code" && <Crosshair className="hero-swarm-tool" size={16} />}
              {pointer === "name" && <TextCursor className="hero-swarm-tool" size={16} />}
            </span>
          </span>
        ))}
      </div>
    </div>
  )
}
