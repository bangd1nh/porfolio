"use client"

import { useLocale, useTranslations } from "next-intl"
import { routing, type Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"

function reloadWithLocale(nextLocale: Locale) {
  // Both languages share URLs. Discard prefetches in the old language
  // while keeping the current section, query and browser history.
  document.cookie = `NEXT_LOCALE=${nextLocale}; Path=/; SameSite=Lax`
  window.location.reload()
}

export function LocaleSwitcher() {
  const locale = useLocale()
  const t = useTranslations("localeSwitcher")

  function switchLocale(nextLocale: Locale) {
    if (nextLocale === locale) return

    reloadWithLocale(nextLocale)
  }

  return (
    <div role="group" aria-label={t("label")} className="grid grid-flow-col gap-0.5">
      {routing.locales.map((loc) => (
        <button
          key={loc}
          type="button"
          onClick={() => switchLocale(loc)}
          aria-current={locale === loc ? "true" : undefined}
          className={cn(
            "min-h-11 min-w-11 cursor-pointer rounded-[var(--radius)] px-1 lg:min-w-0 lg:px-3 py-1.5 text-xs font-semibold tracking-wider uppercase lg:min-h-8",
            "transition-colors duration-150 motion-reduce:transition-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none",
            locale === loc
              ? "bg-primary text-primary-foreground"
              : "text-muted-foreground hover:bg-muted hover:text-foreground"
          )}
        >
          {loc}
        </button>
      ))}
    </div>
  )
}
