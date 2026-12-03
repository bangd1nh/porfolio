"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"

import { normalizeTech } from "@/components/editorial/stack-normalize"
import { cn } from "@/lib/utils"

export type StackGroup = { id: string; label: string; items: readonly string[] }
export type StackProject = { id: string; name: string; uses: readonly string[] }

/** Pick a technology; the panel shows which projects on the page used it. */
export function StackExplorer({
  groups,
  projects,
  initial,
}: {
  groups: readonly StackGroup[]
  projects: readonly StackProject[]
  initial: string
}) {
  const t = useTranslations()
  const [selected, setSelected] = useState(initial)
  const key = normalizeTech(selected)
  const usage = projects.map((project) => ({ ...project, used: project.uses.includes(key) }))
  const anyUsed = usage.some((project) => project.used)

  return (
    <div className="flex min-w-0 flex-[999_1_560px] flex-wrap items-start gap-x-12 gap-y-8">
      <div className="flex min-w-0 flex-[999_1_380px] flex-col">
        {groups.map((group) => (
          <div key={group.id} className="flex flex-col gap-2.5 border-t border-ed-rule py-4">
            <h3 className="font-ed-serif text-[22px] font-normal">{group.label}</h3>
            <ul className="flex flex-wrap gap-2">
              {group.items.map((name) => {
                const on = name === selected
                return (
                  <li key={name}>
                    <button
                      type="button"
                      aria-pressed={on}
                      onClick={() => setSelected(name)}
                      className={cn(
                        "min-h-9 cursor-pointer rounded-full border px-3 font-ed-mono text-sm transition-colors",
                        on
                          ? "border-ed-ink bg-ed-ink text-ed-paper"
                          : "border-ed-ink/30 hover:border-ed-ink"
                      )}
                    >
                      {name}
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))}
      </div>

      <aside
        aria-live="polite"
        className="flex min-w-0 flex-[1_1_280px] flex-col gap-3 border border-ed-ink bg-ed-raised p-5 lg:sticky lg:top-6"
      >
        <p className="font-ed-mono text-xs text-ed-ink-2">{t("stack.usedIn")}</p>
        <p className="font-ed-serif text-4xl leading-[1.05]">
          <span className="ed-marker">{selected}</span>
        </p>
        <ul className="flex flex-col">
          {usage.map((project) => (
            <li
              key={project.id}
              className={cn(
                "flex justify-between gap-3 border-t border-ed-rule py-2.5",
                project.used ? "font-medium" : "text-ed-ink-2"
              )}
            >
              <span>{project.name}</span>
              <span className="font-ed-mono text-xs whitespace-nowrap">
                {project.used ? t("editorial.stack.used") : "—"}
              </span>
            </li>
          ))}
        </ul>
        {anyUsed ? null : <p className="text-sm text-ed-ink-2">{t("editorial.stack.none")}</p>}
      </aside>
    </div>
  )
}
