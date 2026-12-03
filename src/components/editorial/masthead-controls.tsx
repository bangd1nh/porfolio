"use client"

import { Moon, Sun } from "lucide-react"
import { useTheme } from "@teispace/next-themes"
import { useLocale, useTranslations } from "next-intl"
import { useRef, useSyncExternalStore } from "react"

import { openChat } from "@/components/organisms/chat-widget"
import { useGlobalLoader } from "@/components/providers/global-loader"
import { useThemeTransition } from "@/hooks/use-theme-transition"
import { usePathname, useRouter } from "@/i18n/navigation"
import { routing, type Locale } from "@/i18n/routing"
import { CHAT_API_URL } from "@/lib/chat/contract"
import { cn } from "@/lib/utils"

const subscribeNoop = () => () => undefined

/** Language, theme and "ask about Bang" — the interactive end of the masthead. */
export function MastheadControls() {
  const locale = useLocale()
  const router = useRouter()
  const pathname = usePathname()
  const { startLoader } = useGlobalLoader()
  const { resolvedTheme } = useTheme()
  const { startThemeTransition, isTransitioning } = useThemeTransition()
  const t = useTranslations()
  const mounted = useSyncExternalStore(subscribeNoop, () => true, () => false)
  const themeRef = useRef<HTMLButtonElement>(null)

  function switchLocale(next: Locale) {
    if (next === locale) return
    startLoader()
    router.replace(pathname, { locale: next })
  }

  return (
    <div className="flex items-center gap-2">
      <div
        role="group"
        aria-label={t("editorial.masthead.language")}
        className="flex items-center font-ed-mono text-[13px]"
      >
        {routing.locales.map((loc, index) => (
          <span key={loc} className="flex items-center">
            {index > 0 ? (
              <span aria-hidden className="text-ed-ink-2">
                /
              </span>
            ) : null}
            <button
              type="button"
              onClick={() => switchLocale(loc)}
              aria-current={locale === loc ? "true" : undefined}
              className={cn(
                "grid min-h-11 min-w-9 cursor-pointer place-items-center uppercase transition-colors",
                locale === loc
                  ? "text-ed-ink underline underline-offset-4"
                  : "text-ed-ink-2 hover:text-ed-ink"
              )}
            >
              {loc}
            </button>
          </span>
        ))}
      </div>

      {mounted ? (
        <button
          ref={themeRef}
          type="button"
          disabled={isTransitioning}
          onClick={() => void startThemeTransition({ originElement: themeRef.current })}
          aria-label={t("theme.toggle")}
          className="grid size-11 cursor-pointer place-items-center text-ed-ink-2 transition-colors hover:text-ed-ink disabled:opacity-60"
        >
          {resolvedTheme === "dark" ? (
            <Sun className="size-4" aria-hidden />
          ) : (
            <Moon className="size-4" aria-hidden />
          )}
        </button>
      ) : (
        <span aria-hidden className="size-11" />
      )}

      {CHAT_API_URL ? (
        <button
          type="button"
          onClick={openChat}
          className="min-h-11 cursor-pointer rounded-full bg-ed-ink px-[18px] text-sm font-medium text-ed-paper transition-opacity hover:opacity-85"
        >
          {t("chat.open")}
        </button>
      ) : null}
    </div>
  )
}
