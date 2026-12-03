import { getLocale, getTranslations } from "next-intl/server"

import { CONTAINER, MONO } from "@/components/home/ui"
import { projectsContent } from "@/data/projects"
import { getGithubStats } from "@/lib/github-stats"
import { cn } from "@/lib/utils"

/** Every technology the projects on this page shipped with, once each. */
const TICKER = [...new Set(projectsContent.flatMap((project) => project.stack))].join(" · ")

/** The signal-yellow block: three numbers, a marquee and a ticker. */
export async function Signal() {
  const [t, locale, stats] = await Promise.all([getTranslations("home.signal"), getLocale(), getGithubStats()])

  const numbers = [
    stats ? { value: stats.contributions.toLocaleString(locale), label: t("contributions") } : null,
    { value: String(projectsContent.length), label: t("projects") },
    { value: "2024", label: t("since") },
  ].filter((item) => item !== null)

  return (
    <section
      aria-label={t("label")}
      className="overflow-hidden rounded-[40px] bg-home-accent pt-[clamp(56px,7vw,96px)] pb-[clamp(40px,5vw,64px)] text-home-text"
    >
      <dl className={cn(CONTAINER, "grid grid-cols-[repeat(auto-fit,minmax(min(260px,100%),1fr))] gap-4")}>
        {numbers.map((item) => (
          <div
            key={item.label}
            className="flex min-h-[180px] flex-col-reverse justify-between gap-12 rounded-[14px] bg-white/35 p-6"
          >
            <dt className={MONO}>{item.label}</dt>
            <dd className="home-display text-[clamp(56px,6vw,84px)] leading-[0.9] tabular-nums">{item.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-[clamp(40px,5vw,64px)] overflow-hidden border-y border-home-text/25">
        <p className="home-marquee flex w-max">
          <span className="home-display pr-[0.4em] text-[clamp(72px,11vw,168px)] leading-[1.05] whitespace-nowrap">
            {t("marquee")}
          </span>
          <span
            aria-hidden
            className="home-display pr-[0.4em] text-[clamp(72px,11vw,168px)] leading-[1.05] whitespace-nowrap"
          >
            {t("marquee")}
          </span>
        </p>
      </div>
      <p
        className={cn(
          MONO,
          "overflow-hidden border-b border-home-text/25 px-[clamp(16px,3.4vw,48px)] py-3.5 tracking-[0.06em] whitespace-nowrap"
        )}
      >
        {TICKER}
      </p>
    </section>
  )
}
