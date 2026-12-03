"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"

import { normalizeTech } from "@/components/home/stack-normalize"
import { MONO } from "@/components/home/ui"
import { cn } from "@/lib/utils"

export type StackGroup = { id: string; label: string; items: readonly string[] }
export type StackProject = { id: string; name: string; uses: readonly string[] }

/** Pick a technology; the panel lights up the projects that used it. */
export function StackExplorer({
  groups,
  projects,
  initial,
  children,
}: {
  groups: readonly StackGroup[]
  projects: readonly StackProject[]
  initial: string
  children: React.ReactNode
}) {
  const t = useTranslations("home.stack")
  const [selected, setSelected] = useState(initial)
  const key = normalizeTech(selected)
  const usage = projects.map((project) => ({ ...project, used: project.uses.includes(key) }))

  return (
    <>
      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
        {children}
        <div className="flex flex-col">
          {groups.map((group) => (
            <div key={group.id} className="flex flex-wrap gap-x-6 gap-y-2.5 border-t border-home-light/12 py-4">
              <h3 className={cn(MONO, "max-w-[200px] flex-[1_1_160px] pt-2 font-normal text-home-light-2")}>
                {group.label}
              </h3>
              <ul className="flex flex-[999_1_320px] flex-wrap gap-2">
                {group.items.map((name) => {
                  const on = name === selected
                  return (
                    <li key={name}>
                      <button
                        type="button"
                        aria-pressed={on}
                        onClick={() => setSelected(name)}
                        className={cn(
                          "min-h-9 cursor-pointer rounded-[8px] border px-3 font-home-mono text-[13px] transition-colors",
                          on
                            ? "border-home-accent bg-home-accent text-home-text"
                            : "border-home-light/20 hover:border-home-light/60"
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
      </div>

      <aside
        aria-live="polite"
        className="home-dots flex min-w-0 flex-[1_1_320px] flex-col gap-4 rounded-[18px] border border-home-light/12 bg-home-panel p-6 lg:sticky lg:top-6"
      >
        <p className={cn(MONO, "text-home-light-2")}>{t("usedIn")}</p>
        <p className="text-[44px] leading-none font-medium tracking-[-0.03em] break-words text-home-accent">
          {selected}
        </p>
        <ul className="flex flex-col">
          {usage.map((project) => (
            <li
              key={project.id}
              className={cn(
                "flex justify-between gap-3 border-t border-home-light/12 py-3",
                project.used ? "text-home-light" : "text-[#6e6d68]"
              )}
            >
              <span>{project.name}</span>
              <span className={cn(MONO, "text-[11px] whitespace-nowrap")}>{project.used ? t("used") : "—"}</span>
            </li>
          ))}
        </ul>
        {usage.some((project) => project.used) ? null : (
          <p className="text-sm text-home-light-2">{t("none")}</p>
        )}
      </aside>
    </>
  )
}
