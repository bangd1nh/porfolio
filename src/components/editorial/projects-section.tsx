import Image from "next/image"
import { getTranslations } from "next-intl/server"

import { AtsMockup } from "@/components/editorial/ats-mockup"
import { ED_MONO, ED_NOTE, Marked, SectionHead } from "@/components/editorial/section-head"
import { TransitionLink } from "@/components/molecules/transition-link"
import { FEATURED_PROJECT_ID, projectsContent, type ProjectItem } from "@/data/projects"
import { cn } from "@/lib/utils"

function pad(n: number) {
  return String(n).padStart(2, "0")
}

function host(url: string) {
  return new URL(url).host.replace(/^www\./, "")
}

/** § 02: the featured project as a spread, the rest as an illustrated index. */
export async function ProjectsSection() {
  const t = await getTranslations()
  const now = t("editorial.profile.now")
  const period = (project: ProjectItem) => project.period.replace("Present", now)
  const item = (project: ProjectItem, key: "title" | "outcome" | "descriptor" | "role") =>
    t(`projects.items.${project.id}.${key}`)

  const featured = projectsContent.find((p) => p.id === FEATURED_PROJECT_ID) ?? projectsContent[0]
  const others = projectsContent.filter((p) => p.id !== featured.id)
  const featuredLinks = [
    { url: featured.liveUrl, label: host(featured.liveUrl) },
    ...(featured.liveLinks ?? []).map((link) => ({ url: link.url, label: host(link.url) })),
  ]

  return (
    <section
      id="projects"
      aria-labelledby="projects-title"
      className="flex flex-col gap-12 pt-[clamp(80px,10vw,144px)]"
    >
      <div className="flex flex-wrap items-baseline gap-x-12 gap-y-2">
        <SectionHead index="02" title={t("site.nav.projects")} titleId="projects-title" />
        <p className="flex-[999_1_560px] text-lg text-ed-ink-2">{t("projects.description")}</p>
      </div>

      {/* Spread: the featured project */}
      <article className="flex flex-col gap-8 border-t-[3px] border-double border-ed-ink pt-6">
        <div className={cn(ED_MONO, "flex flex-wrap justify-between gap-x-6 gap-y-2")}>
          <span>
            <span className="text-ed-red">№ 01</span> · {item(featured, "descriptor")}
          </span>
          <span className="tabular-nums">{period(featured)}</span>
        </div>
        <div className="flex flex-wrap items-end gap-x-12 gap-y-4">
          <h3 className="flex-[999_1_520px] font-ed-serif text-[clamp(40px,5.4vw,76px)] leading-none font-normal tracking-[-0.025em]">
            {item(featured, "title")}
          </h3>
          <p className={cn(ED_NOTE, "flex-[1_1_260px] -rotate-2")}>
            {t("editorial.projects.ucNote")}
          </p>
        </div>
        <p className="max-w-[32em] text-[clamp(19px,1.8vw,23px)] leading-[1.45] text-pretty">
          <Marked text={item(featured, "outcome")} accent={t("editorial.projects.ucAccent")} />
        </p>

        <figure className="flex flex-col gap-2.5">
          <AtsMockup />
          <figcaption className="text-[13px] text-ed-ink-2">
            {t("editorial.projects.figureCaption")}
          </figcaption>
        </figure>

        <div className="flex flex-wrap gap-x-16 gap-y-10">
          <blockquote className="flex min-w-0 flex-[999_1_480px] flex-col gap-3">
            <p className="font-ed-serif text-[clamp(26px,2.8vw,38px)] leading-[1.25] tracking-[-0.01em] text-pretty">
              <span aria-hidden className="text-ed-red">“</span>
              {t(`projects.items.${featured.id}.bullets.highlight3`)}
              <span aria-hidden className="text-ed-red">”</span>
            </p>
            <footer className={ED_MONO}>{t("editorial.projects.quoteSource")}</footer>
          </blockquote>
          <dl className="flex min-w-0 flex-[1_1_300px] flex-col border-b border-ed-rule text-[15px]">
            <div className="flex flex-col border-t border-ed-ink py-2.5">
              <dt className="font-ed-mono text-xs text-ed-ink-2">{t("editorial.projects.role")}</dt>
              <dd>
                {item(featured, "role")} · {t("projects.teamSize", { count: featured.teamSize })}
              </dd>
            </div>
            <div className="flex flex-col border-t border-ed-rule py-2.5">
              <dt className="font-ed-mono text-xs text-ed-ink-2">{t("editorial.projects.stack")}</dt>
              <dd className="font-ed-mono text-[13px] leading-[1.7]">{featured.stack.join(" · ")}</dd>
            </div>
            <div className="flex flex-wrap gap-x-5 gap-y-1 border-t border-ed-rule py-2.5">
              {featuredLinks.map((link) => (
                <a key={link.url} href={link.url} target="_blank" rel="noopener noreferrer">
                  {link.label} ↗
                </a>
              ))}
              <TransitionLink href={`/projects/${featured.id}`} className="hover:text-ed-red">
                {t("projects.viewDetails")} →
              </TransitionLink>
            </div>
          </dl>
        </div>
      </article>

      {/* Index of the other projects */}
      <ol className="grid grid-cols-[repeat(auto-fit,minmax(min(300px,100%),1fr))] gap-x-8 gap-y-12 border-t border-ed-ink pt-8">
        {others.map((project, index) => (
          <li key={project.id}>
            <article className="flex flex-col gap-3.5">
              <div className="border border-ed-ink">
                <div className="border-b border-ed-rule px-2.5 py-1.5 font-ed-mono text-[11px] text-ed-ink-2">
                  {host(project.liveUrl)}
                </div>
                <div className="ed-hatch grid aspect-[4/3] place-items-center bg-ed-raised">
                  <Image
                    src={project.icon}
                    alt=""
                    width={160}
                    height={160}
                    className="h-auto w-1/3 object-contain"
                  />
                </div>
              </div>
              <p className={ED_MONO}>
                <span className="text-ed-red">№ {pad(index + 2)}</span> · {item(project, "descriptor")} ·{" "}
                <span className="tabular-nums">{period(project)}</span>
              </p>
              <h3 className="flex flex-wrap items-baseline gap-x-3.5 gap-y-1 font-ed-serif text-[34px] leading-tight font-normal">
                {item(project, "title")}
                {project.id === "matchtutors" ? (
                  <span className={cn(ED_NOTE, "-rotate-3 text-[22px]")}>
                    {t("editorial.projects.capstoneNote")}
                  </span>
                ) : null}
              </h3>
              <p>{item(project, "outcome")}</p>
              <p className="font-ed-mono text-[13px] text-ed-ink-2">
                {project.stack.slice(0, 5).join(" · ")}
              </p>
              <p className="flex flex-wrap gap-x-5 gap-y-1 text-[15px]">
                <a href={project.liveUrl} target="_blank" rel="noopener noreferrer">
                  {t("projects.live")} ↗
                </a>
                <TransitionLink href={`/projects/${project.id}`} className="hover:text-ed-red">
                  {t("projects.viewDetails")} →
                </TransitionLink>
              </p>
            </article>
          </li>
        ))}
      </ol>
    </section>
  )
}
