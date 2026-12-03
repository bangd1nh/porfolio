import { getTranslations } from "next-intl/server"

import { StackExplorer } from "@/components/home/stack-explorer"
import { normalizeTech } from "@/components/home/stack-normalize"
import { CONTAINER, Tag, TwoTone } from "@/components/home/ui"
import { projectsContent } from "@/data/projects"
import { getSkillGroupsById, type StackGroupId } from "@/data/stack"
import { cn } from "@/lib/utils"

const GROUP_ORDER: readonly StackGroupId[] = ["frameworks", "languages", "databases", "api", "ai", "other", "security"]

/** Stack on a dark sheet, cross-referenced with the projects. */
export async function Stack() {
  const t = await getTranslations()
  const byId = getSkillGroupsById()

  const groups = GROUP_ORDER.map((id) => ({ id, label: t(`profile.skills.${id}`), items: byId[id].items }))
  const projects = projectsContent.map((project) => ({
    id: project.id,
    name: t(`projects.items.${project.id}.title`),
    uses: project.stack.map(normalizeTech),
  }))

  return (
    <section
      id="stack"
      aria-labelledby="stack-title"
      className="mt-4 rounded-t-[40px] bg-home-ink text-home-light"
    >
      <div className={cn(CONTAINER, "flex flex-wrap items-start gap-x-16 gap-y-12 py-[clamp(72px,8vw,112px)]")}>
        <StackExplorer groups={groups} projects={projects} initial="Next.js">
          <Tag dark>{t("home.stack.tag")}</Tag>
          <h2
            id="stack-title"
            className="text-[clamp(34px,4vw,52px)] leading-[1.05] font-medium tracking-[-0.03em] text-balance"
          >
            <TwoTone lead={t("home.stack.lead")} tail={t("home.stack.tail")} />
          </h2>
        </StackExplorer>
      </div>
    </section>
  )
}
