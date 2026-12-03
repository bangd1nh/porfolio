import { getLocale, getTranslations } from "next-intl/server"

import { MONO } from "@/components/home/ui"
import { getGithubStats, type GithubContributionWeek } from "@/lib/github-stats"
import { cn } from "@/lib/utils"

const CHARS = ["·", ":", "+", "*", "#"] as const
const TONES = [
  "text-[#3a3a37]",
  "text-[#6e6d68]",
  "text-home-light-2",
  "text-[#e4e3dd]",
  "text-home-accent",
] as const

/** Each day is drawn as a 3×2 block of characters. */
const DAY_W = 3
const DAY_H = 2
/** Advance of one character: 0.6em glyph + 0.12em tracking. */
const CHAR_EM = 0.72

type Level = 0 | 1 | 2 | 3 | 4

/** Sun→Sat slots per week, so partial first and last weeks line up. */
function levelGrid(weeks: readonly GithubContributionWeek[]): (Level | null)[][] {
  return weeks.map((week) => {
    const slots: (Level | null)[] = Array.from({ length: 7 }, () => null)
    for (const day of week.days) {
      slots[new Date(`${day.date}T00:00:00Z`).getUTCDay()] = day.level
    }
    return slots
  })
}

/** Small deterministic jitter so the field reads as texture, not a table. */
function jitter(x: number, y: number) {
  const n = Math.sin(x * 12.9898 + y * 78.233) * 43758.5453
  return n - Math.floor(n) < 0.12 ? -1 : 0
}

/** One row of characters, merged into runs of the same tone. */
function rowRuns(grid: (Level | null)[][], y: number) {
  const runs: Array<{ level: Level | null; text: string }> = []
  const cols = grid.length * DAY_W
  for (let x = 0; x < cols; x++) {
    const day = grid[Math.floor(x / DAY_W)][Math.floor(y / DAY_H)]
    const level = day === null ? null : (Math.max(0, day + jitter(x, y)) as Level)
    const ch = level === null ? " " : CHARS[level]
    const last = runs.at(-1)
    if (last && last.level === level) last.text += ch
    else runs.push({ level, text: ch })
  }
  return runs
}

/** Figure 01: six months of real GitHub contributions, drawn in glyphs. */
export async function GlyphField() {
  const [t, locale, stats] = await Promise.all([getTranslations("home.hero"), getLocale(), getGithubStats()])

  if (!stats || stats.weeks.length === 0) {
    return <p className={cn(MONO, "border-y border-home-light/15 py-4 text-home-light-2")}>{t("offline")}</p>
  }

  const count = stats.contributions.toLocaleString(locale)
  const grid = levelGrid(stats.weeks)
  const cols = grid.length * DAY_W
  const rows = Array.from({ length: 7 * DAY_H }, (_, y) => rowRuns(grid, y))

  return (
    <figure className="flex flex-col gap-2.5">
      <div className={cn(MONO, "flex flex-wrap justify-between gap-x-6 gap-y-1.5 text-home-light-2")}>
        <span>{t("figure", { count })}</span>
        <span>{t("figureHint")}</span>
      </div>
      <div
        role="img"
        aria-label={t("figureLabel", { count })}
        className="overflow-hidden border-y border-home-light/15 py-3.5 [container-type:inline-size]"
      >
        <div
          aria-hidden
          className="font-home-mono leading-[1.15] tracking-[0.12em] whitespace-pre"
          style={{ fontSize: `calc(100cqi / ${(cols * CHAR_EM).toFixed(2)})` }}
        >
          {rows.map((runs, y) => (
            <div key={y}>
              {runs.map((run, i) => (
                <span key={i} className={run.level === null ? undefined : TONES[run.level]}>
                  {run.text}
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </figure>
  )
}

export function GlyphFieldSkeleton() {
  return <div aria-hidden className="aspect-[78/16] w-full animate-pulse border-y border-home-light/15 bg-home-light/[0.03] motion-reduce:animate-none" />
}
