import { Suspense } from "react"
import { getTranslations } from "next-intl/server"

import { GithubFigure, GithubFigureSkeleton } from "@/components/editorial/github-figure"
import { ED_MONO, ED_NOTE, Marked } from "@/components/editorial/section-head"
import { TransitionLink } from "@/components/molecules/transition-link"
import { resumeLinks } from "@/data/resume"
import { cn } from "@/lib/utils"

const TOC = [
  { href: "#profile", key: "profile", index: "01" },
  { href: "#projects", key: "projects", index: "02" },
  { href: "#stack", key: "stack", index: "03" },
  { href: "#contact", key: "contact", index: "04" },
] as const

/** The cover: name set huge, the headline, a table of contents and Figure 1. */
export async function Cover() {
  const t = await getTranslations()

  return (
    <section id="about" aria-labelledby="cover-name" className="pt-[clamp(24px,4vw,48px)]">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2 border-b-[3px] border-double border-ed-ink pb-4">
        <h1
          id="cover-name"
          className="font-ed-serif text-[clamp(48px,8.2vw,124px)] leading-[0.92] font-normal tracking-[-0.04em]"
        >
          {t("hero.name")}
        </h1>
        <p className={cn(ED_MONO, "mb-2.5 flex items-center gap-2")}>
          <span aria-hidden className="size-2 rounded-full bg-ed-red" />
          {t("hero.availability")}
        </p>
      </div>

      <div className="flex flex-wrap gap-x-[72px] gap-y-10 pt-12 pb-14">
        <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-6">
          <p className="font-ed-mono text-[13px] text-ed-red">{t("editorial.cover.kicker")}</p>
          <p className="font-ed-serif text-[clamp(36px,4.6vw,64px)] leading-[1.06] tracking-[-0.02em] text-balance">
            <Marked text={t("hero.headline")} accent={t("hero.headlineAccent")} />
          </p>
          <p
            className={cn(ED_NOTE, "-mt-2 ml-[clamp(0px,18vw,260px)] origin-left -rotate-2")}
          >
            {t("editorial.cover.note")}
          </p>
          <p className="max-w-[34em] text-[clamp(17px,1.5vw,19px)] text-pretty text-ed-ink-2">
            {t("hero.positioning")}
          </p>
          <div className="flex flex-wrap items-center gap-x-7 gap-y-3">
            <a
              href="#projects"
              className="inline-flex min-h-12 items-center gap-2.5 bg-ed-ink px-6 font-medium text-ed-paper no-underline transition-opacity hover:opacity-85"
            >
              {t("hero.cta")} <span aria-hidden>↓</span>
            </a>
            <TransitionLink href={resumeLinks.pagePath} className="font-medium hover:text-ed-red">
              {t("editorial.cover.cv")} ↗
            </TransitionLink>
          </div>
        </div>

        <nav
          aria-label={t("editorial.cover.toc")}
          className="flex min-w-0 flex-[1_1_300px] flex-col border-t border-ed-ink"
        >
          <p className={cn(ED_MONO, "py-3")}>{t("editorial.cover.toc")}</p>
          <ol className="flex flex-col border-b border-ed-rule">
            {TOC.map((item) => (
              <li key={item.href} className="border-t border-ed-rule">
                <a
                  href={item.href}
                  className="group flex items-baseline gap-3 py-3 no-underline"
                >
                  <span className="font-ed-serif text-2xl group-hover:text-ed-red">
                    {t(`site.nav.${item.key}`)}
                  </span>
                  <span aria-hidden className="flex-1 -translate-y-1 border-b border-dotted border-ed-ink/40" />
                  <span className="font-ed-mono text-[13px] text-ed-red">§ {item.index}</span>
                </a>
              </li>
            ))}
          </ol>
        </nav>
      </div>

      <Suspense fallback={<GithubFigureSkeleton />}>
        <GithubFigure />
      </Suspense>
    </section>
  )
}
