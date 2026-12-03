import Image from "next/image"
import { getTranslations } from "next-intl/server"

import { CONTAINER, MONO, Tag, TwoTone } from "@/components/home/ui"
import { TransitionLink } from "@/components/molecules/transition-link"
import { experienceContent } from "@/data/experience"
import { getSkillGroupsById } from "@/data/stack"
import { resumeLinks } from "@/data/resume"
import { cn } from "@/lib/utils"

const CARD = "flex flex-col border-home-text/15"
const VISUAL = "aspect-[16/11] border-b border-home-text/15 bg-home-sand"
const LINK = cn(MONO, "mt-auto pt-4 text-[13px] no-underline transition-colors hover:text-home-muted")

/** Profile on cream: two-tone statement, bio and three cards. */
export async function Profile() {
  const t = await getTranslations()
  const now = t("home.profile.now")
  const aiSkills = getSkillGroupsById().ai.items.slice(0, 6)

  const timeline = [
    ...experienceContent.map((item) => ({
      period: item.period.replace("Present", now).replace(" – ", " — "),
      place: t(`experience.items.${item.id}.company`),
    })),
    { period: "2021 — 2025", place: t("home.profile.school") },
  ]

  return (
    <section id="profile" aria-labelledby="profile-title" className={cn(CONTAINER, "pt-[clamp(88px,10vw,140px)]")}>
      <Tag className="mb-7">{t("home.profile.tag")}</Tag>
      <div className="mb-14 flex flex-wrap items-end justify-between gap-x-16 gap-y-6">
        <h2
          id="profile-title"
          className="flex-[999_1_560px] text-[clamp(34px,4vw,56px)] leading-[1.05] font-medium tracking-[-0.03em] text-balance"
        >
          <TwoTone lead={t("home.profile.lead")} tail={t("home.profile.tail")} />
        </h2>
        <p className="max-w-[420px] flex-[1_1_320px] text-home-muted">{t("home.profile.bio")}</p>
      </div>

      <div className="grid grid-cols-[repeat(auto-fit,minmax(min(320px,100%),1fr))] border border-home-text/15 [&>article+article]:border-l max-lg:[&>article+article]:border-t max-lg:[&>article+article]:border-l-0">
        <article className={CARD}>
          <div className={cn(VISUAL, "relative overflow-hidden")}>
            <Image
              src="/profile/bang.jpg"
              alt={t("home.profile.photoAlt")}
              fill
              sizes="(max-width: 1024px) 100vw, 33vw"
              className="object-cover object-[50%_30%] grayscale-[0.3]"
            />
          </div>
          <div className="flex flex-1 flex-col gap-2.5 p-7 pb-8">
            <h3 className="text-[28px] font-medium tracking-[-0.02em]">{t("home.profile.nowTitle")}</h3>
            <p className="text-home-muted">{t("home.profile.nowBody")}</p>
            <a href="#projects" className={LINK}>
              {t("home.profile.nowLink")} →
            </a>
          </div>
        </article>

        <article className={CARD}>
          <div className={cn(VISUAL, "flex items-center justify-center p-6")}>
            <ol className="w-full max-w-[300px] font-home-mono text-xs">
              {timeline.map((row, index) => (
                <li
                  key={row.place}
                  className={cn(
                    "flex justify-between gap-3 border border-home-text/12 bg-white px-3 py-2.5",
                    index > 0 && "border-t-0",
                    index === 0 && "rounded-t-[8px]",
                    index === timeline.length - 1 && "rounded-b-[8px]"
                  )}
                >
                  <span className="tabular-nums">{row.period}</span>
                  <span className="text-home-muted">{row.place}</span>
                </li>
              ))}
            </ol>
          </div>
          <div className="flex flex-1 flex-col gap-2.5 p-7 pb-8">
            <h3 className="text-[28px] font-medium tracking-[-0.02em]">{t("home.profile.journeyTitle")}</h3>
            <p className="text-home-muted">{t("home.profile.journeyBody")}</p>
            <TransitionLink href={resumeLinks.pagePath} className={LINK}>
              {t("home.profile.journeyLink")} →
            </TransitionLink>
          </div>
        </article>

        <article className={CARD}>
          <div className={cn(VISUAL, "flex items-center justify-center p-6")}>
            <ul className="flex max-w-[300px] flex-wrap justify-center gap-2 font-home-mono text-xs">
              {aiSkills.map((skill, index) => (
                <li
                  key={skill}
                  className={cn(
                    "rounded-full px-3 py-1.5",
                    index === 0
                      ? "bg-home-text text-home-light"
                      : index === aiSkills.length - 1
                        ? "bg-home-accent"
                        : "border border-home-text/15 bg-white"
                  )}
                >
                  {skill}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-1 flex-col gap-2.5 p-7 pb-8">
            <h3 className="text-[28px] font-medium tracking-[-0.02em]">{t("home.profile.aiTitle")}</h3>
            <p className="text-home-muted">{t("home.profile.aiBody")}</p>
            <a href="#stack" className={LINK}>
              {t("home.profile.aiLink")} →
            </a>
          </div>
        </article>
      </div>
    </section>
  )
}
