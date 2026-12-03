import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { GlyphField, GlyphFieldSkeleton } from "@/components/home/glyph-field"
import { SiteNav } from "@/components/home/site-nav"
import { CONTAINER, MONO, TwoTone } from "@/components/home/ui"
import { TransitionLink } from "@/components/molecules/transition-link"
import { resumeLinks } from "@/data/resume"
import { cn } from "@/lib/utils"

const SHIPPED_WITH = ["UC Talent Labs", "Unchain Labs", "Guscent", "FPT Software"] as const

/** The dark opening sheet: nav, headline, Figure 01 and who I've shipped with. */
export async function Hero() {
  const t = await getTranslations()

  return (
    <section
      id="about"
      aria-labelledby="hero-title"
      className="relative overflow-hidden rounded-b-[40px] bg-home-ink text-home-light"
    >
      <div className={cn(CONTAINER, "pt-4 pb-12")}>
        <SiteNav />

        <div className="flex flex-wrap items-end justify-between gap-x-12 gap-y-8 pt-[clamp(80px,12vw,160px)] pb-[clamp(40px,5vw,64px)]">
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
            <p className={cn(MONO, "inline-flex items-center gap-2 self-start rounded-[6px] border border-home-light/25 px-2.5 py-1")}>
              <span aria-hidden className="size-[7px] rounded-full bg-home-accent" />
              {t("home.hero.availability")}
            </p>
            <h1
              id="hero-title"
              className="text-[clamp(44px,6vw,84px)] leading-[1.02] font-medium tracking-[-0.035em] text-balance"
            >
              <TwoTone lead={t("home.hero.lead")} tail={t("home.hero.tail")} />
            </h1>
          </div>
          <div className="flex max-w-[460px] flex-[1_1_340px] flex-col gap-5">
            <p className="text-[clamp(18px,1.6vw,21px)] leading-[1.45] text-[#d9d8d2]">{t("hero.positioning")}</p>
            <div className="flex flex-wrap gap-2.5">
              <a
                href="#projects"
                className="inline-flex min-h-11 items-center gap-2 rounded-[8px] bg-home-accent px-[18px] font-medium text-home-text no-underline transition-opacity hover:opacity-90"
              >
                {t("hero.cta")} <span aria-hidden>↓</span>
              </a>
              <TransitionLink
                href={resumeLinks.pagePath}
                className="inline-flex min-h-11 items-center gap-2 rounded-[8px] border border-home-light/30 px-[18px] font-medium no-underline transition-colors hover:border-home-light"
              >
                {t("home.hero.cv")} ↗
              </TransitionLink>
            </div>
          </div>
        </div>

        <Suspense fallback={<GlyphFieldSkeleton />}>
          <GlyphField />
        </Suspense>

        <div className="flex flex-wrap items-baseline gap-x-8 gap-y-3 pt-9 sm:justify-between sm:gap-x-10">
          <span className={cn(MONO, "w-full text-home-light-2 sm:w-auto")}>{t("home.hero.shippedWith")}</span>
          {SHIPPED_WITH.map((name) => (
            <span key={name} className="text-[22px] font-semibold tracking-[-0.02em] text-[#cfcec8]">
              {name}
            </span>
          ))}
        </div>
      </div>
    </section>
  )
}
