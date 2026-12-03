import { getTranslations } from "next-intl/server"

import { MastheadControls } from "@/components/editorial/masthead-controls"
import { ED_CONTAINER, ED_MONO } from "@/components/editorial/section-head"

const NAV = [
  { href: "#profile", key: "profile" },
  { href: "#projects", key: "projects" },
  { href: "#stack", key: "stack" },
  { href: "#contact", key: "contact" },
] as const

export async function Masthead() {
  const t = await getTranslations()

  return (
    <header className={`${ED_CONTAINER} pt-5`}>
      <div className="flex flex-wrap items-center justify-between gap-x-8 gap-y-2 border-b border-ed-ink pb-2">
        <span className={ED_MONO}>{t("editorial.masthead.tagline")}</span>
        <nav aria-label={t("site.mainNavigation")} className="flex flex-wrap items-center gap-x-6 gap-y-1">
          <ul className="flex flex-wrap items-center gap-x-6 gap-y-1 text-[15px]">
            {NAV.map((item) => (
              <li key={item.href}>
                <a href={item.href} className="inline-flex min-h-11 items-center no-underline hover:text-ed-red">
                  {t(`site.nav.${item.key}`)}
                </a>
              </li>
            ))}
          </ul>
          <MastheadControls />
        </nav>
      </div>
    </header>
  )
}
