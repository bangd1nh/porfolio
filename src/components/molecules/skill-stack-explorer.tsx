"use client"

import { useState } from "react"

import { SkillIcon } from "@/components/atoms/skill-icon"
import { TransitionLink } from "@/components/molecules/transition-link"

type SkillGroup = {
  title: string
  status: string
  tools: readonly { name: string; role?: string }[]
}

type SkillStackExplorerProps = {
  groups: readonly SkillGroup[]
  aiProjects: readonly { id: string; title: string }[]
  usedIn: string
}

const pad = (value: number) => String(value).padStart(2, "0")

/** The four rows also act as a legend for the exploded view in the WebGL stage. */
export function SkillStackExplorer({ groups, aiProjects, usedIn }: SkillStackExplorerProps) {
  const [selected, setSelected] = useState(0)

  return (
    <div className="col-span-full grid grid-cols-subgrid items-center gap-y-6">
      <div
        aria-hidden
        data-stack-window
        data-layer={selected}
        className="stack-visual relative col-span-full grid place-items-center lg:col-span-4"
      >
        <div className="stack-static">
          {groups.map((group, i) => (
            <span key={group.title} data-lit={i === selected} />
          ))}
        </div>
        <div className="stack-caption flex items-center gap-3 font-mono text-xs">
          <span className="font-bold text-primary">{pad(selected + 1)}</span>
          <span className="h-px w-10 bg-current opacity-40" />
          {groups[selected]?.status}
        </div>
      </div>

      <div className="stack-layers col-span-full lg:col-span-6 lg:pl-8">
        {groups.map(({ title, tools, status }, i) => (
          <div className="stack-layer" key={title} data-active={i === selected}>
            <button
              type="button"
              className="grid w-full cursor-pointer gap-3 py-5 text-left outline-offset-4 focus-visible:outline-2 focus-visible:outline-ring short:py-3"
              aria-pressed={i === selected}
              onPointerEnter={(e) => {
                if (e.pointerType === "mouse") setSelected(i)
              }}
              onFocus={() => setSelected(i)}
              onClick={() => setSelected(i)}
            >
              <span className="flex items-baseline gap-3">
                <span className="layer-index font-mono text-xs">{pad(i + 1)}</span>
                <span className="font-heading text-xl leading-tight font-semibold tracking-tight sm:text-2xl">
                  {title}
                </span>
                <span className="ml-auto hidden font-mono text-[11px] text-muted-foreground xl:block">
                  {status}
                </span>
              </span>
              <span className="grid grid-cols-2 gap-x-2 gap-y-4 sm:flex sm:flex-wrap sm:gap-x-5 sm:gap-y-3">
                {tools.map(({ name, role }) => (
                  <span key={name} className="inline-flex min-w-0 items-center gap-1.5 sm:gap-2">
                    <SkillIcon name={name} className="size-5" />
                    <span className="grid min-w-0 gap-1 [overflow-wrap:anywhere]">
                      <span className="text-[clamp(0.8125rem,3.7vw,0.875rem)] leading-tight font-semibold">{name}</span>
                      <span className="font-mono text-[10px] text-muted-foreground">{role}</span>
                    </span>
                  </span>
                ))}
              </span>
            </button>
            {i === 2 && (
              <p className="flex flex-wrap items-center gap-x-3 gap-y-2 pb-4 font-mono text-[11px] text-muted-foreground">
                {usedIn}
                {aiProjects.map(({ id, title }) => (
                  <TransitionLink
                    key={id}
                    href={`/projects/${id}`}
                    prefetch={false}
                    className="inline-flex min-h-11 items-center text-foreground underline decoration-primary sm:min-h-0 underline-offset-4 hover:text-primary"
                  >
                    {title}
                  </TransitionLink>
                ))}
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  )
}
