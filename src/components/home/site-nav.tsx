"use client"

import { useLocale, useTranslations } from "next-intl"

import { openChat } from "@/components/organisms/chat-widget"
import { useGlobalLoader } from "@/components/providers/global-loader"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { CHAT_API_URL } from "@/lib/chat/contract"
import { cn } from "@/lib/utils"

const LINKS = [
  { href: "#profile", key: "profile" },
  { href: "#projects", key: "projects" },
  { href: "#stack", key: "stack" },
  { href: "#contact", key: "contact" },
] as const

/** Floating bar at the top of the dark hero sheet. */
export function SiteNav() {
  const t = useTranslations()
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const { startLoader } = useGlobalLoader()

  function switchLocale(next: Locale) {
    if (next === locale) return
    startLoader()
    router.replace(pathname, { locale: next })
  }

  return (
    <header className="relative z-10 flex flex-wrap items-center justify-between gap-x-6 gap-y-2 rounded-[14px] border border-home-light/15 bg-home-ink/80 py-2 pr-2 pl-4 backdrop-blur-sm">
      <a href="#about" className="text-[19px] font-semibold tracking-[-0.01em] no-underline">
        {t("site.name")}
      </a>
      <nav aria-label={t("site.mainNavigation")} className="flex flex-wrap items-center gap-x-5 gap-y-1 text-[15px]">
        <ul className="flex flex-wrap items-center gap-x-5 gap-y-1">
          {LINKS.map((link) => (
            <li key={link.href}>
              <a href={link.href} className="inline-flex min-h-10 items-center no-underline transition-colors hover:text-home-accent">
                {t(`site.nav.${link.key}`)}
              </a>
            </li>
          ))}
        </ul>
        <div role="group" aria-label={t("home.nav.language")} className="flex items-center font-home-mono text-xs">
          {routing.locales.map((loc, index) => (
            <span key={loc} className="flex items-center">
              {index > 0 ? <span aria-hidden className="text-home-light-2">/</span> : null}
              <button
                type="button"
                onClick={() => switchLocale(loc)}
                aria-current={locale === loc ? "true" : undefined}
                className={cn(
                  "grid min-h-10 min-w-8 cursor-pointer place-items-center uppercase transition-colors",
                  locale === loc ? "text-home-light" : "text-home-light-2 hover:text-home-light"
                )}
              >
                {loc}
              </button>
            </span>
          ))}
        </div>
        <div className="flex items-center gap-2">
          {CHAT_API_URL ? (
            <button
              type="button"
              onClick={openChat}
              className="min-h-10 cursor-pointer rounded-[8px] border border-home-light/30 px-3.5 text-sm font-medium transition-colors hover:border-home-light"
            >
              {t("chat.open")}
            </button>
          ) : null}
          <a
            href="#contact"
            className="inline-flex min-h-10 items-center rounded-[8px] bg-home-accent px-3.5 text-sm font-medium text-home-text no-underline transition-opacity hover:opacity-90"
          >
            {t("home.nav.contactCta")}
          </a>
        </div>
      </nav>
    </header>
  )
}
