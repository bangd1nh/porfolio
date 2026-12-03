import { getTranslations } from "next-intl/server"

import { SectionHead } from "@/components/editorial/section-head"
import { StackExplorer } from "@/components/editorial/stack-explorer"
import { normalizeTech } from "@/components/editorial/stack-normalize"
import { projectsContent } from "@/data/projects"
import { getSkillGroupsById, type StackGroupId } from "@/data/stack"

const GROUP_ORDER: readonly StackGroupId[] = [
  "frameworks",
  "languages",
  "databases",
  "api",
  "ai",
  "other",
  "security",
]

/** § 03: the toolkit, cross-referenced with the projects above. */
export async function StackSection() {
  const t = await getTranslations()
  const byId = getSkillGroupsById()

  const groups = GROUP_ORDER.map((id) => ({
    id,
    label: t(`profile.skills.${id}`),
    items: byId[id].items,
  }))
  const projects = projectsContent.map((project) => ({
    id: project.id,
    name: t(`projects.items.${project.id}.title`),
    uses: project.stack.map(normalizeTech),
  }))

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="flex flex-wrap gap-x-12 gap-y-6 pt-[clamp(80px,10vw,144px)]"
    >
      <SectionHead index="03" title={t("site.nav.stack")} titleId="stack-title">
        <p className="mt-2 text-[15px] text-ed-ink-2">{t("editorial.stack.hint")}</p>
      </SectionHead>
      <StackExplorer groups={groups} projects={projects} initial="Next.js" />
    </section>
  )
}
