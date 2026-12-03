import { getTranslations } from "next-intl/server"

import { CONTAINER, MONO, Tag } from "@/components/home/ui"
import { TransitionLink } from "@/components/molecules/transition-link"
import { FEATURED_PROJECT_ID, projectsContent } from "@/data/projects"
import { cn } from "@/lib/utils"

/** Sample pipeline — an illustration of the Smart ATS, not real candidates. */
const PIPELINE = [
  {
    key: "applied",
    count: 12,
    cards: [
      { name: "Trần Minh Khoa", meta: "Backend · NestJS", note: { key: "match", score: 86 }, lead: true },
      { name: "Lê Thu Hà", meta: "Fullstack · Node", note: { key: "match", score: 79 } },
    ],
  },
  { key: "screening", count: 5, cards: [{ name: "Phạm Quốc Huy", meta: "Backend · Go", note: { key: "referred" } }] },
  { key: "interview", count: 2, cards: [{ name: "Võ Ngọc Anh", meta: "Backend · GraphQL", note: { key: "slot" } }] },
  { key: "offer", count: 1, cards: [{ name: "Đỗ Hải Nam", meta: "Backend", note: { key: "warranty" } }] },
] as const

const AI_STEPS = ["cv", "extract", "embed", "rag", "result"] as const

function host(url: string) {
  return new URL(url).host.replace(/^www\./, "")
}

/** Projects: the list on the left, product panels on the right. */
export async function Projects() {
  const t = await getTranslations()
  const now = t("home.profile.now")
  const featured = projectsContent.find((p) => p.id === FEATURED_PROJECT_ID) ?? projectsContent[0]

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="mt-[clamp(88px,10vw,140px)] rounded-t-[40px] bg-home-cream-2"
    >
      <div className={cn(CONTAINER, "flex flex-wrap items-start gap-x-16 gap-y-12 py-[clamp(72px,8vw,112px)]")}>
        <div className="flex min-w-0 flex-[1_1_380px] flex-col">
          <Tag className="mb-6">{t("home.projects.tag")}</Tag>
          <h2
            id="projects-title"
            className="mb-10 text-[clamp(34px,4vw,52px)] leading-[1.05] font-medium tracking-[-0.03em]"
          >
            {t("home.projects.title")}
          </h2>
          <ol className="border-b border-home-text/20">
            {projectsContent.map((project) => (
              <li key={project.id} className="flex flex-col gap-2 border-t border-home-text/20 py-6">
                <p className={cn(MONO, "flex flex-wrap justify-between gap-x-4 text-home-muted")}>
                  <span>{t(`projects.items.${project.id}.descriptor`)}</span>
                  <span className="tabular-nums">{project.period.replace("Present", now).replace(" – ", " — ")}</span>
                </p>
                <h3 className="text-[26px] font-medium tracking-[-0.02em]">
                  {t(`projects.items.${project.id}.title`)}
                </h3>
                <p className="text-base text-home-muted">{t(`projects.items.${project.id}.outcome`)}</p>
                <div className="mt-1.5 flex flex-wrap gap-2 text-[13px]">
                  <TransitionLink
                    href={`/projects/${project.id}`}
                    className="rounded-[6px] border border-home-text/30 px-2.5 py-1.5 no-underline transition-colors hover:border-home-text"
                  >
                    {t("home.projects.caseStudy")} ↳
                  </TransitionLink>
                  <a
                    href={project.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-[6px] px-2.5 py-1.5 text-home-muted no-underline transition-colors hover:text-home-text"
                  >
                    {host(project.liveUrl)} ↗
                  </a>
                </div>
              </li>
            ))}
          </ol>
        </div>

        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-5">
          {/* ATS pipeline */}
          <div className="home-dots flex flex-col gap-5 overflow-hidden rounded-[18px] bg-[#141413] p-7 text-home-light">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-[30px] font-medium tracking-[-0.02em]">{t("home.projects.atsTitle")}</h3>
              <a
                href={featured.previewUrl ?? featured.liveUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-[6px] border border-home-light/30 px-2 py-1 text-xs whitespace-nowrap no-underline transition-colors hover:border-home-light"
              >
                {host(featured.previewUrl ?? featured.liveUrl)} ↗
              </a>
            </div>
            <div className="overflow-x-auto">
              <div className="grid min-w-[640px] grid-cols-4 gap-2.5 text-[13px]">
                {PIPELINE.map((column) => (
                  <div
                    key={column.key}
                    className="flex flex-col gap-2 rounded-[10px] border border-home-light/10 bg-home-light/5 p-2.5"
                  >
                    <p className={cn(MONO, "flex justify-between text-[11px] text-home-light-2")}>
                      <span>{t(`home.projects.mock.${column.key}`)}</span>
                      <span className="tabular-nums">{column.count}</span>
                    </p>
                    {column.cards.map((card) => (
                      <div
                        key={card.name}
                        className="flex flex-col gap-0.5 rounded-[8px] border border-home-light/10 bg-home-card p-2.5"
                      >
                        <span className="font-medium">{card.name}</span>
                        <span className="text-home-light-2">{card.meta}</span>
                        <span
                          className={cn(
                            MONO,
                            "text-[11px]",
                            "lead" in card && card.lead ? "text-home-accent" : "text-home-light-2"
                          )}
                        >
                          {card.note.key === "match"
                            ? t("home.projects.mock.match", { score: card.note.score })
                            : t(`home.projects.mock.${card.note.key}`)}
                        </span>
                      </div>
                    ))}
                  </div>
                ))}
              </div>
            </div>
            <p className={cn(MONO, "text-[11px] text-home-grey")}>{t("home.projects.sample")}</p>
          </div>

          {/* AI pipeline */}
          <div className="home-dots flex flex-col gap-6 rounded-[18px] bg-home-panel-2 p-7 text-home-light">
            <div className="flex items-start justify-between gap-4">
              <h3 className="text-[30px] font-medium tracking-[-0.02em]">{t("home.projects.aiTitle")}</h3>
              <span className="rounded-[6px] border border-home-light/30 px-2 py-1 text-xs whitespace-nowrap">FastAPI</span>
            </div>
            <ol className="flex flex-wrap items-center gap-2.5 font-home-mono text-[13px]">
              {AI_STEPS.map((step, index) => (
                <li key={step} className="flex items-center gap-2.5">
                  {index > 0 ? (
                    <span aria-hidden className="text-home-grey">
                      →
                    </span>
                  ) : null}
                  <span
                    className={cn(
                      "rounded-[8px] px-3 py-2.5",
                      step === "result" ? "bg-home-accent text-home-text" : "border border-home-light/20"
                    )}
                  >
                    {t(`home.projects.aiSteps.${step}`)}
                  </span>
                </li>
              ))}
            </ol>
            <p className="max-w-[36em] text-[#cfcec8]">{t(`projects.items.${featured.id}.bullets.highlight3`)}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
