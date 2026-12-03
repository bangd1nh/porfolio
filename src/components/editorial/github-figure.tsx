import { getLocale, getTranslations } from "next-intl/server"

import { ED_MONO, ED_NOTE } from "@/components/editorial/section-head"
import { contactLinks } from "@/data/contact"
import { getGithubStats, type GithubContributionWeek } from "@/lib/github-stats"
import { cn } from "@/lib/utils"

const LEVEL_CLASS = [
  "ring-1 ring-inset ring-ed-rule",
  "bg-ed-ink/20",
  "bg-ed-ink/40",
  "bg-ed-ink/65",
  "bg-ed-ink/90",
] as const

type Slot = { date: string; level: 0 | 1 | 2 | 3 | 4 } | null

/** Seven Sun→Sat slots per week, so partial first and last weeks line up. */
function toSlots(weeks: readonly GithubContributionWeek[]): Slot[][] {
  return weeks.map((week) => {
    const slots: Slot[] = Array.from({ length: 7 }, () => null)
    for (const day of week.days) {
      slots[new Date(`${day.date}T00:00:00Z`).getUTCDay()] = {
        date: day.date,
        level: day.level,
      }
    }
    return slots
  })
}

function monthLabels(weeks: readonly GithubContributionWeek[], locale: string) {
  const labels: Array<{ label: string; left: number }> = []
  let lastMonth = -1
  weeks.forEach((week, index) => {
    const first = week.days[0]
    if (!first) return
    const date = new Date(`${first.date}T00:00:00Z`)
    const month = date.getUTCMonth()
    if (month === lastMonth) return
    lastMonth = month
    const prev = labels.at(-1)
    if (prev && index / weeks.length - prev.left < 0.1) return
    labels.push({
      label: date.toLocaleString(locale, { month: "short", timeZone: "UTC" }),
      left: index / weeks.length,
    })
  })
  return labels
}

function Figure({ children }: { children: React.ReactNode }) {
  return (
    <figure className="flex flex-col gap-5 border-t border-ed-ink pt-5">{children}</figure>
  )
}

export function GithubFigureSkeleton() {
  return (
    <Figure>
      <div aria-hidden className="h-[clamp(56px,7vw,96px)] w-64 animate-pulse bg-ed-ink/10 motion-reduce:animate-none" />
      <div aria-hidden className="aspect-[26/7] w-full animate-pulse bg-ed-ink/5 motion-reduce:animate-none" />
    </Figure>
  )
}

/** Figure 1: six months of real GitHub contributions, full width. */
export async function GithubFigure() {
  const [t, locale, stats] = await Promise.all([
    getTranslations(),
    getLocale(),
    getGithubStats(),
  ])

  if (!stats) {
    return (
      <Figure>
        <p className={ED_MONO}>
          <span className="text-ed-red">{t("editorial.figure.label")}</span>
        </p>
        <p className="font-ed-serif text-3xl">{t("hero.github.unavailableTitle")}</p>
        <a href={contactLinks.github} target="_blank" rel="noopener noreferrer" className="w-fit">
          {t("hero.github.openProfile")} ↗
        </a>
      </Figure>
    )
  }

  const contributions = stats.contributions.toLocaleString(locale)
  const metrics = [
    { label: t("hero.collage.repos"), value: stats.repos.toLocaleString(locale) },
    {
      label: t("hero.collage.organizations"),
      value: stats.organizations.length.toLocaleString(locale),
    },
    { label: t("hero.collage.shippingSince"), value: "2024" },
  ]
  const slots = toSlots(stats.weeks)
  const months = monthLabels(stats.weeks, locale)

  return (
    <Figure>
      <div className="flex flex-wrap items-end justify-between gap-x-10 gap-y-4">
        <p className="flex flex-wrap items-baseline gap-x-4 gap-y-2">
          <span className="font-ed-mono text-[13px] text-ed-red">{t("editorial.figure.label")}</span>
          <span className="font-ed-serif text-[clamp(56px,7vw,96px)] leading-none tracking-[-0.03em] tabular-nums">
            {contributions}
          </span>
          <span className="text-ed-ink-2">{t("editorial.figure.contributions")}</span>
        </p>
        <dl className="flex gap-8">
          {metrics.map((metric) => (
            <div key={metric.label} className="flex flex-col">
              <dt className="font-ed-mono text-xs text-ed-ink-2">{metric.label}</dt>
              <dd className="font-ed-serif text-[32px] leading-tight tabular-nums">{metric.value}</dd>
            </div>
          ))}
        </dl>
      </div>

      <div
        role="img"
        aria-label={t("editorial.figure.chartLabel", { count: contributions })}
        className="flex flex-col gap-2"
      >
        <div className="flex gap-[clamp(2px,0.4vw,5px)]">
          {slots.map((week, weekIndex) => (
            <div key={weekIndex} className="grid flex-1 gap-[clamp(2px,0.4vw,5px)]">
              {week.map((slot, dayIndex) => (
                <span
                  key={slot?.date ?? `${weekIndex}-${dayIndex}`}
                  className={cn("block aspect-square", slot ? LEVEL_CLASS[slot.level] : null)}
                />
              ))}
            </div>
          ))}
        </div>
        <div aria-hidden className="relative h-4 font-ed-mono text-xs text-ed-ink-2">
          {months.map((month, index) => (
            <span
              key={month.label}
              className={cn("absolute top-0 whitespace-nowrap", index % 2 === 1 && "max-sm:hidden")}
              style={{ left: `${month.left * 100}%` }}
            >
              {month.label}
            </span>
          ))}
        </div>
      </div>

      <figcaption className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2 text-[13px] text-ed-ink-2">
        <span>{t("editorial.figure.caption")}</span>
        <a
          href={contactLinks.github}
          target="_blank"
          rel="noopener noreferrer"
          className={cn(ED_NOTE, "-rotate-[1.5deg] text-[22px] no-underline")}
        >
          {t("editorial.figure.note")}
        </a>
      </figcaption>
    </Figure>
  )
}
