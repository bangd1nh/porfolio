"use client"

import { Briefcase, GitBranch, GraduationCap } from "lucide-react"
import { useId, useState } from "react"

import { useHasChanged } from "@/hooks/use-has-changed"
import { cn } from "@/lib/utils"

export type JourneyEntry = {
  id: string
  kind: "work" | "education"
  title: string
  subtitle: string
  period: string
  current?: boolean
  summary?: string
  bullets?: readonly string[]
  linkHref?: string
  linkLabel?: string
}

type JourneyTabsProps = {
  /** Chronological, oldest first. */
  entries: readonly JourneyEntry[]
  label: string
  currentLabel: string
  className?: string
}

/** Bullets beyond this are dropped on short desktop screens. */
const COMPACT_BULLETS = 3

/**
 * Horizontal career rail — each stop is a tab; the yellow track fills up to
 * the selected stop and its story opens below.
 */
export function JourneyTabs({ entries, label, currentLabel, className }: JourneyTabsProps) {
  const baseId = useId()
  const [active, setActive] = useState(entries.length - 1)
  // Story swaps animate in (CSS, keyed remount) — not on first paint.
  const animate = useHasChanged(active)
  const entry = entries[active]
  const fill = entries.length > 1 ? active / (entries.length - 1) : 1

  if (!entry) return null

  const Icon = entry.kind === "education" ? GraduationCap : Briefcase
  const bullets = entry.bullets ?? []

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return
    event.preventDefault()
    const step = event.key === "ArrowRight" ? 1 : -1
    const next = (active + step + entries.length) % entries.length
    setActive(next)
    document.getElementById(`${baseId}-tab-${next}`)?.focus()
  }

  return (
    <div className={cn("grid min-h-0 grid-rows-[auto_minmax(0,1fr)] gap-4 short:gap-3", className)}>
      <div
        role="tablist"
        aria-label={label}
        className="journey-rail relative grid"
        style={
          {
            gridTemplateColumns: `repeat(${entries.length}, minmax(0, 1fr))`,
            "--journey-fill": fill,
            "--journey-count": entries.length,
          } as React.CSSProperties
        }
        onKeyDown={onKeyDown}
      >
        <span className="journey-track" aria-hidden />
        {entries.map((item, index) => {
          const selected = index === active
          return (
            <button
              key={item.id}
              id={`${baseId}-tab-${index}`}
              type="button"
              role="tab"
              aria-selected={selected}
              aria-controls={`${baseId}-panel`}
              tabIndex={selected ? 0 : -1}
              data-active={selected}
              data-passed={index <= active}
              onClick={() => setActive(index)}
              className="journey-stop group/stop grid min-h-11 min-w-0 cursor-pointer content-start justify-items-start gap-2 pr-1 text-left outline-none focus-visible:ring-2 focus-visible:ring-ring sm:pr-3"
            >
              <span className="hidden max-w-full font-mono text-[9px] sm:block leading-4 tracking-[0.06em] whitespace-nowrap text-muted-foreground sm:text-[10px] sm:tracking-[0.12em]">
                {item.period}
              </span>
              <span className="journey-node" aria-hidden />
              <span className="grid min-w-0 gap-0.5">
                <span className="journey-stop-title font-heading text-sm leading-tight font-semibold tracking-tight text-balance sm:text-lg">
                  {item.title}
                </span>
                <span className="hidden text-xs text-muted-foreground sm:block">{item.subtitle}</span>
              </span>
            </button>
          )
        })}
      </div>

      <div
        id={`${baseId}-panel`}
        role="tabpanel"
        aria-labelledby={`${baseId}-tab-${active}`}
        data-spotlight
        className="studio-panel studio-reticle relative max-h-full min-h-0 self-start overflow-hidden rounded-[var(--radius)]"
      >
          <article
            key={entry.id}
            className={cn(
              "grid content-start gap-3 p-4 sm:p-5 short:gap-2 short:p-4",
              animate && "motion-enter"
            )}
          >
            <header className="flex flex-wrap items-start justify-between gap-3">
              <div className="flex min-w-0 items-center gap-3">
                <span className="grid size-10 shrink-0 place-items-center rounded-[var(--radius)] bg-primary text-primary-foreground shadow-[0_8px_20px_-6px_color-mix(in_oklch,var(--primary)_55%,transparent)]">
                  <Icon className="size-4" aria-hidden />
                </span>
                <div className="grid min-w-0 gap-0.5">
                  <h3 className="font-heading text-xl leading-tight font-semibold tracking-tight">
                    {entry.title}
                  </h3>
                  <p className="text-sm font-medium text-foreground/80">{entry.subtitle}</p>
                </div>
              </div>
              <p className="flex items-center gap-2 font-mono text-[10px] font-semibold text-muted-foreground">
                {entry.current ? (
                  <span className="inline-flex items-center gap-1.5 border border-primary px-1.5 py-0.5 text-foreground">
                    <span className="size-1.5 bg-primary" aria-hidden />
                    {currentLabel}
                  </span>
                ) : null}
                {entry.period}
              </p>
            </header>

            {entry.summary ? (
              <p className="max-w-2xl text-sm leading-relaxed text-muted-foreground">
                {entry.summary}
              </p>
            ) : null}

            {bullets.length > 0 ? (
              <ul className="grid gap-2 border-t border-border pt-3">
                {bullets.map((bullet, index) => (
                  <li
                    key={bullet}
                    className={cn(
                      "grid grid-cols-[1rem_minmax(0,1fr)] gap-2 text-sm leading-relaxed sm:grid-cols-[1.5rem_minmax(0,1fr)]",
                      index >= COMPACT_BULLETS && "short:hidden",
                      animate && "motion-enter-x"
                    )}
                    style={{ "--i": index } as React.CSSProperties}
                  >
                    <span className="pt-0.5 font-mono text-[10px] font-bold text-primary">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            {entry.linkHref && entry.linkLabel ? (
              <a
                href={entry.linkHref}
                target="_blank"
                rel="noopener noreferrer"
                className="system-link inline-flex min-h-11 w-fit items-center gap-1.5 sm:min-h-0"
              >
                <GitBranch className="size-3.5" aria-hidden />
                {entry.linkLabel}
              </a>
            ) : null}
          </article>
      </div>
    </div>
  )
}
