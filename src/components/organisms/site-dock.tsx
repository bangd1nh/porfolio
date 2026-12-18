"use client"

import { House, Menu, X } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react"

import { LocaleSwitcher } from "@/components/molecules/locale-switcher"
import { NavLink } from "@/components/molecules/nav-link"
import { ThemeToggle } from "@/components/molecules/theme-toggle"
import { TransitionLink } from "@/components/molecules/transition-link"
import { Button } from "@/components/ui/button"
import { HOME_SECTIONS, NAV_ITEMS } from "@/data/site"
import { useDockVisibility } from "@/hooks/use-dock-visibility"
import { usePathname } from "@/i18n/navigation"
import { cn } from "@/lib/utils"

function getNavHref(sectionId: string) {
  return `#${sectionId}`
}

export function SiteDock() {
  const t = useTranslations("site")
  const pathname = usePathname()
  const home = pathname === "/"
  const [menuOpen, setMenuOpen] = useState(false)
  const [activeHref, setActiveHref] = useState("#about")
  const currentHref = home
    ? activeHref
    : pathname.startsWith("/projects/") ? "#projects" : null
  const menuId = useId()
  const dockRef = useRef<HTMLElement>(null)
  const menuButtonRef = useRef<HTMLButtonElement>(null)
  const progressRef = useRef<HTMLSpanElement>(null)
  const navRef = useRef<HTMLElement>(null)
  const indicatorRef = useRef<HTMLSpanElement>(null)
  const { visible } = useDockVisibility({ menuOpen })

  // One underline glides to the active link: measured once per change and
  // moved with transform only (no layout animation).
  useLayoutEffect(() => {
    const nav = navRef.current
    const indicator = indicatorRef.current
    if (!nav || !indicator) return

    const place = () => {
      const link = nav.querySelector<HTMLElement>("[data-nav-active]")
      if (!link || link.offsetWidth === 0) {
        indicator.dataset.ready = ""
        return
      }
      const inset = 10
      indicator.style.setProperty("--indicator-x", `${link.offsetLeft + inset}px`)
      indicator.style.setProperty("--indicator-w", `${Math.max(0, link.offsetWidth - inset * 2)}`)
      if (indicator.dataset.ready !== "true") {
        // First placement jumps; later ones glide.
        requestAnimationFrame(() => {
          indicator.dataset.ready = "true"
        })
      }
    }

    place()
    const resize = new ResizeObserver(place)
    resize.observe(nav)
    return () => resize.disconnect()
  }, [activeHref, pathname, t])

  useEffect(() => {
    if (!menuOpen) return

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false)
        menuButtonRef.current?.focus({ preventScroll: true })
      }
    }
    const onOutside = (event: PointerEvent) => {
      if (!dockRef.current?.contains(event.target as Node)) setMenuOpen(false)
    }
    const desktop = window.matchMedia("(min-width: 1024px)")
    const close = () => setMenuOpen(false)
    desktop.addEventListener("change", close)
    window.addEventListener("keydown", onKeyDown)
    window.addEventListener("pointerdown", onOutside)
    return () => {
      desktop.removeEventListener("change", close)
      window.removeEventListener("keydown", onKeyDown)
      window.removeEventListener("pointerdown", onOutside)
    }
  }, [menuOpen])

  useEffect(() => {
    if (!home) return
    const sections = HOME_SECTIONS.map((id) => document.getElementById(id)).filter(
      (section): section is HTMLElement => section !== null
    )
    const visibility = new Map<string, number>()

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          visibility.set(entry.target.id, entry.intersectionRatio)
        })
        const active = [...visibility.entries()].sort((a, b) => b[1] - a[1])[0]
        if (active?.[1]) setActiveHref(getNavHref(active[0]))
      },
      { rootMargin: "-20% 0px -55% 0px", threshold: [0, 0.05, 0.2, 0.5] }
    )

    sections.forEach((section) => observer.observe(section))
    return () => observer.disconnect()
  }, [home])

  useEffect(() => {
    let frame = 0
    const updateProgress = () => {
      frame = 0
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight
      const progress = maxScroll > 0 ? Math.min(1, window.scrollY / maxScroll) : 0
      if (progressRef.current) {
        progressRef.current.style.transform = `scaleX(${progress})`
      }
      if (!home) return
      if (progress >= 0.995) setActiveHref("#contact")
      else if (window.scrollY <= 1) setActiveHref("#about")
    }
    const requestUpdate = () => {
      if (!frame) frame = window.requestAnimationFrame(updateProgress)
    }

    updateProgress()
    window.addEventListener("scroll", requestUpdate, { passive: true })
    window.addEventListener("resize", requestUpdate)
    return () => {
      window.removeEventListener("scroll", requestUpdate)
      window.removeEventListener("resize", requestUpdate)
      if (frame) window.cancelAnimationFrame(frame)
    }
  }, [home])

  return (
    <header ref={dockRef} className={cn("site-dock", visible && "site-dock-visible")}>
      <span className="page-progress" aria-hidden>
        <span ref={progressRef} />
      </span>
      {menuOpen ? (
        <nav
          id={menuId}
          data-lenis-prevent
          aria-label={t("mobileNavigation")}
          className="studio-panel-heavy mb-2 grid gap-1 overflow-y-auto overscroll-contain rounded-[var(--radius)] p-2 lg:hidden"
        >
          {NAV_ITEMS.map((item, index) => (
            <NavLink
              key={item.href}
              href={home ? item.href : `/${item.href}`}
              label={t(`nav.${item.labelKey}`)}
              index={index}
              isActive={currentHref === item.href}
              className="px-4 py-3 text-foreground"
              onNavigate={() => setMenuOpen(false)}
            />
          ))}
        </nav>
      ) : null}

      <div className="studio-panel-heavy grid grid-flow-col items-center gap-1 rounded-[var(--radius)] px-2 py-1 sm:gap-3 sm:px-4 lg:py-2">
        <TransitionLink
          href="/"
          aria-label={t("name")}
          data-magnetic
          className="font-heading inline-flex min-h-11 shrink-0 items-center gap-2 text-sm font-semibold tracking-tight transition-opacity duration-150 hover:opacity-85 motion-reduce:transition-none sm:text-base lg:min-h-8"
          onClick={() => setMenuOpen(false)}
        >
          <House className="dock-home-icon hidden size-4" aria-hidden />
          <span className="dock-wordmark inline-flex items-center gap-2">
            <span className="size-2 rounded-full bg-primary shadow-[0_0_12px_var(--primary)]" aria-hidden />
            {t("name")}
          </span>
        </TransitionLink>

        <span
          className="hidden h-4 w-px bg-border lg:block"
          aria-hidden
        />

        <nav
          ref={navRef}
          aria-label={t("mainNavigation")}
          className="relative hidden grid-flow-col items-center gap-0.5 lg:grid"
        >
          <span ref={indicatorRef} className="dock-nav-indicator" aria-hidden />
          {NAV_ITEMS.map((item, index) => (
            <NavLink
              key={item.href}
              href={home ? item.href : `/${item.href}`}
              label={t(`nav.${item.labelKey}`)}
              index={index}
              isActive={currentHref === item.href}
              sharedIndicator
            />
          ))}
        </nav>

        <div className="dock-controls grid grid-flow-col items-center gap-1 lg:gap-1.5">
          <Button
            ref={menuButtonRef}
            type="button"
            variant="outline"
            size="icon-lg"
            className="order-last lg:hidden"
            aria-expanded={menuOpen}
            aria-controls={menuId}
            aria-label={menuOpen ? t("menuClose") : t("menuOpen")}
            onClick={() => setMenuOpen((open) => !open)}
          >
            {menuOpen ? (
              <X aria-hidden />
            ) : (
              <Menu aria-hidden />
            )}
          </Button>

          <div className="dock-preferences grid grid-flow-col items-center gap-0.5 rounded-[var(--radius)] lg:gap-1 lg:border lg:border-border lg:bg-muted/50 lg:p-1">
            <ThemeToggle />
            <LocaleSwitcher />
          </div>
        </div>
      </div>
    </header>
  )
}
