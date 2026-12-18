import { getLenisInstance } from "@/lib/lenis-scroll"

/** Dispatched before programmatic scroll so any listener can suppress wheel hijacking. */
export const SECTION_PAGER_LOCK_EVENT = "section-pager-lock"

/** Match typical smooth-scroll duration. */
export const SECTION_SCROLL_LOCK_MS = 1050

let scrollingToId: string | null = null
let scrollClearTimer: ReturnType<typeof setTimeout> | null = null
let lastScrollId: string | null = null
let lastScrollAt = 0

export function lockSectionPager() {
  window.dispatchEvent(new CustomEvent(SECTION_PAGER_LOCK_EVENT))
}

function getScrollPad(): number {
  return (
    parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0
  )
}

function getScrollTopForElement(el: HTMLElement): number {
  return el.getBoundingClientRect().top + window.scrollY - getScrollPad()
}

function clearScrollingTarget(id: string) {
  if (scrollingToId === id) scrollingToId = null
}

/** Scroll to an in-page hash target via Lenis (when active) or native scroll. */
export function scrollToHashSection(
  hash: string,
  smooth = true,
  historyMode: "push" | "replace" = "replace"
): boolean {
  smooth = smooth && !prefersReducedMotion()
  const id = hash.replace(/^#/, "")
  if (!id) return false

  const el = document.getElementById(id)
  if (!el) return false

  const now = Date.now()
  if (lastScrollId === id && now - lastScrollAt < 80) return true
  lastScrollId = id
  lastScrollAt = now

  if (scrollingToId !== null && scrollingToId !== id) {
    window.scrollTo({ top: window.scrollY, behavior: "instant" })
  }

  scrollingToId = id
  if (scrollClearTimer) clearTimeout(scrollClearTimer)

  const lenis = getLenisInstance()
  if (lenis && smooth) {
    lenis.scrollTo(el, {
      offset: -getScrollPad(),
      duration: 1.15,
      easing: (t) => 1 - Math.pow(1 - t, 4),
    })
  } else {
    const top = getScrollTopForElement(el)
    window.scrollTo({ top, behavior: smooth ? "smooth" : "instant" })
  }

  if (historyMode === "push" && window.location.hash !== `#${id}`) {
    history.pushState(null, "", `#${id}`)
  } else {
    history.replaceState(null, "", `#${id}`)
  }
  lockSectionPager()

  const finish = () => clearScrollingTarget(id)

  if (smooth && "onscrollend" in window) {
    window.addEventListener("scrollend", finish, { once: true })
  }

  scrollClearTimer = setTimeout(finish, smooth ? SECTION_SCROLL_LOCK_MS : 0)

  return true
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches
}
