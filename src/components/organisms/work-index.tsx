"use client"

import { ArrowRight, ArrowUpRight } from "lucide-react"
import Image from "next/image"
import { useEffect, useRef, useState } from "react"

import { TransitionLink } from "@/components/molecules/transition-link"
import { Button } from "@/components/ui/button"
import { useHasChanged } from "@/hooks/use-has-changed"
import { useMediaQuery } from "@/hooks/use-media-query"
import { cn } from "@/lib/utils"

export type WorkIndexProject = {
  id: string
  icon: string
  title: string
  period: string
  outcome: string
  descriptor: string
  role: string
  stack: readonly string[]
  proof: readonly string[]
  liveUrl: string
  featured: boolean
}

type WorkIndexProps = {
  projects: readonly WorkIndexProject[]
  labels: {
    viewDetails: string
    live: string
    featured: string
    role: string
    stack: string
    cursorView: string
    cursorLive: string
  }
}

const STACK_PREVIEW = 6

const pad = (value: number) => String(value).padStart(2, "0")
const hostOf = (url: string) => url.replace(/^https?:\/\//, "").replace(/\/$/, "")

/** Scroll chooses the project while the preview is sticky. Explicit previews
 * stay put until the next scroll step, even if the pointer rests on a row. */
export function WorkIndex({ projects, labels }: WorkIndexProps) {
  const rootRef = useRef<HTMLDivElement>(null)
  const [active, setActive] = useState(0)
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)")
  const stageChanged = useHasChanged(active)
  const project = projects[active] ?? projects[0]

  useEffect(() => {
    const pin = rootRef.current?.closest<HTMLElement>(".work-pin")
    const reel = pin?.parentElement
    if (!pin || !reel || reducedMotion) return

    let frame = 0
    let previous = -1
    const update = () => {
      frame = 0
      const distance = reel.offsetHeight - pin.offsetHeight
      if (distance <= 1) return
      const progress = Math.min(1, Math.max(0, -reel.getBoundingClientRect().top / distance))
      const step = Math.round(progress * (projects.length - 1))
      pin.style.setProperty("--reel-progress", String(progress))
      if (step === previous) return
      previous = step
      if (!rootRef.current?.contains(document.activeElement)) setActive(step)
    }
    const queue = () => {
      if (!frame) frame = requestAnimationFrame(update)
    }
    const resize = new ResizeObserver(() => {
      reel.toggleAttribute("data-tall", pin.offsetHeight > window.innerHeight + 2)
      queue()
    })
    resize.observe(pin)
    resize.observe(reel)
    window.addEventListener("scroll", queue, { passive: true })
    window.addEventListener("resize", queue)
    update()
    return () => {
      resize.disconnect()
      cancelAnimationFrame(frame)
      window.removeEventListener("scroll", queue)
      window.removeEventListener("resize", queue)
    }
  }, [projects.length, reducedMotion])

  useEffect(() => {
    if (!project) return
    window.dispatchEvent(
      new CustomEvent("portfolio:project-stage", { detail: { id: project.id } })
    )
  }, [project])

  if (!project) return null

  return (
    <div
      ref={rootRef}
      className="col-span-10 grid min-h-0 grid-cols-subgrid gap-y-6 lg:grid-rows-[minmax(0,1fr)]"
      data-project={project.id}
    >
      <ol
        data-reveal-group
        data-reveal-stagger="0.08"
        className="col-span-10 grid content-start border-t border-border lg:col-span-5 lg:grid-rows-4 lg:content-stretch"
      >
        {projects.map((item, index) => {
          const isActive = index === active
          return (
            <li key={item.id} className="min-h-0">
              <TransitionLink
                href={`/projects/${item.id}`}
                prefetch={false}
                data-active={isActive}
                data-cursor-label={labels.cursorView}
                aria-current={isActive ? "true" : undefined}
                onPointerMove={(event) => {
                  if (event.pointerType === "mouse" && !isActive) setActive(index)
                }}
                onFocus={() => setActive(index)}
                className="work-row group/row relative grid h-full grid-cols-[2.5rem_minmax(0,1fr)_2rem] items-center gap-x-2 gap-y-3 border-b border-border py-5 outline-none focus-visible:bg-foreground/[0.04] sm:grid-cols-[3rem_minmax(0,1fr)_auto] sm:gap-x-4 lg:py-3"
              >
                <span className="grid size-10 place-items-center overflow-hidden rounded-lg bg-white p-1.5 lg:hidden">
                  <Image src={item.icon} alt="" width={32} height={32} unoptimized className="size-full object-contain" />
                </span>
                <span className="work-row-index hidden font-mono text-xs font-bold tracking-[0.12em] lg:block">
                  {pad(index + 1)}
                </span>

                <span className="contents min-w-0 gap-1.5 lg:grid">
                  <span className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-1">
                    <span className="work-row-title min-w-0 font-heading text-[clamp(1rem,5vw,1.375rem)] leading-[1.1] font-bold tracking-tight [overflow-wrap:anywhere] sm:text-3xl xl:text-[2.35rem] short:text-2xl">
                      {item.title}
                    </span>
                    {item.featured ? (
                      <span className="inline-flex h-5 items-center bg-primary px-1.5 font-mono text-[10px] font-bold text-primary-foreground">
                        {labels.featured}
                      </span>
                    ) : null}
                  </span>
                  <span className="col-span-full font-mono text-[11px] text-muted-foreground">
                    {item.descriptor}
                    <span className="mx-2 text-primary" aria-hidden>
                      /
                    </span>
                    <span className="whitespace-nowrap">{item.period}</span>
                  </span>
                  <span className="col-span-full text-sm leading-relaxed text-foreground/80 lg:hidden">
                    {item.outcome}
                  </span>
                </span>

                <span
                  className="work-row-arrow col-start-3 row-start-1 grid size-8 sm:size-10 shrink-0 place-items-center rounded-[var(--radius)] border border-border-brutal"
                  aria-hidden
                >
                  <ArrowRight className="size-4" />
                </span>

              </TransitionLink>
            </li>
          )
        })}
      </ol>

      <div className="hidden min-h-0 lg:col-span-5 lg:grid">
        <WorkStage
          project={project}
          index={active}
          total={projects.length}
          labels={labels}
          animate={stageChanged}
        />
      </div>
    </div>
  )
}

function WorkStage({
  project,
  index,
  total,
  labels,
  animate,
}: {
  project: WorkIndexProject
  index: number
  total: number
  labels: WorkIndexProps["labels"]
  animate: boolean
}) {
  const extraStack = project.stack.length - STACK_PREVIEW

  return (
    <article
      className="work-preview grid h-full min-h-0 grid-rows-[auto_minmax(0,1fr)_auto_auto] overflow-hidden rounded-[var(--radius)]"
    >
      <header className="flex items-center gap-3 border-b border-border px-4 py-2.5">
        <span className="flex gap-1.5" aria-hidden>
          <span className="size-2 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" />
          <span className="size-2 rounded-full border border-foreground/30" />
          <span className="size-2 rounded-full border border-foreground/30" />
        </span>
        <span className="min-w-0 flex-1 truncate rounded-[var(--radius)] border border-foreground/15 bg-background/30 px-2.5 py-1 font-mono text-[11px] text-muted-foreground">
          <span className="text-muted-foreground dark:text-foreground/40">https://</span>
          <span
            key={project.id}
            className={cn("inline-block text-foreground", animate && "motion-enter-host")}
          >
            {hostOf(project.liveUrl)}
          </span>
        </span>
        <span className="flex items-center gap-2 font-mono text-[10px] font-bold tracking-[0.12em]">
          <span className="size-1.5 rounded-full bg-primary shadow-[0_0_8px_var(--primary)]" aria-hidden />
          <span className="text-primary">{pad(index + 1)}</span>
          <span className="text-muted-foreground">/ {pad(total)}</span>
        </span>
      </header>

      <a
        href={project.liveUrl}
        target="_blank"
        rel="noopener noreferrer"
        data-cursor-label={labels.cursorLive}
        aria-label={`${labels.live}: ${project.title}`}
        data-project-window
        className="work-stage-media relative grid min-h-36 place-items-center overflow-hidden border-b border-border"
      >
        <span
          key={`n-${project.id}`}
          className={cn("work-stage-number", animate && "motion-enter-rise")}
          aria-hidden
        >
          {pad(index + 1)}
        </span>
        <span
          key={project.id}
          className={cn(
            "work-stage-sticker relative grid place-items-center",
            animate && "motion-enter-pop"
          )}
        >
          <Image
            src={project.icon}
            alt={`${project.title} logo`}
            width={320}
            height={200}
            unoptimized
            className="h-auto max-h-24 w-auto max-w-[11rem] object-contain short:max-h-16"
          />
        </span>
      </a>

      <div
        key={project.id}
        className={cn(
          "grid content-start gap-3 px-5 py-4 short:gap-2 short:py-3",
          animate && "motion-enter"
        )}
        style={{ "--enter-y": "18px" } as React.CSSProperties}
      >
        <p className="font-mono text-[10px] text-muted-foreground">
          {labels.role}
          <span className="mx-2 text-primary" aria-hidden>
            /
          </span>
          <span className="text-foreground">{project.role}</span>
        </p>
        <p className="font-heading text-xl leading-snug font-semibold tracking-tight text-balance short:text-lg">
          {project.outcome}
        </p>
        <ul className="flex flex-wrap gap-1.5">
          {project.proof.map((item) => (
            <li
              key={item}
              className="border border-primary/60 bg-primary/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-foreground"
            >
              {item}
            </li>
          ))}
        </ul>
        <ul
          className="flex flex-wrap gap-1.5 short:hidden"
          aria-label={labels.stack}
        >
          {project.stack.slice(0, STACK_PREVIEW).map((item) => (
            <li
              key={item}
              className="border border-foreground/15 px-2 py-0.5 text-xs font-medium text-muted-foreground"
            >
              {item}
            </li>
          ))}
          {extraStack > 0 ? (
            <li className="px-1 py-0.5 font-mono text-xs text-muted-foreground">
              +{extraStack}
            </li>
          ) : null}
        </ul>
      </div>

      <footer className="flex flex-wrap gap-2 border-t border-border px-5 py-4 short:py-3">
        <Button
          data-magnetic
          className="group min-h-11 flex-1"
          nativeButton={false}
          render={<TransitionLink href={`/projects/${project.id}`} prefetch={false} />}
        >
          {labels.viewDetails}
          <ArrowRight
            data-icon="inline-end"
            className="transition-transform duration-300 group-hover:translate-x-1 motion-reduce:transition-none"
            aria-hidden
          />
        </Button>
        <Button
          variant="outline"
          data-magnetic
          className="min-h-11"
          nativeButton={false}
          render={<a href={project.liveUrl} target="_blank" rel="noopener noreferrer" />}
        >
          {labels.live}
          <ArrowUpRight data-icon="inline-end" aria-hidden />
        </Button>
      </footer>
    </article>
  )
}
