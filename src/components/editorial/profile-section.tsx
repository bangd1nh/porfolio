import Image from "next/image"
import { getLocale, getTranslations } from "next-intl/server"

import { ED_MONO, ED_NOTE, Marked, SectionHead } from "@/components/editorial/section-head"
import { experienceContent } from "@/data/experience"
import { profileContent } from "@/data/profile"
import type { Locale } from "@/i18n/routing"
import { cn } from "@/lib/utils"

/** § 01: portrait, the statement, facts and the work journey. */
export async function ProfileSection() {
  const [t, locale] = await Promise.all([getTranslations(), getLocale() as Promise<Locale>])
  const now = t("editorial.profile.now")

  const facts = [
    { label: t("profile.fields.role"), value: profileContent.role[locale] },
    { label: t("profile.fields.birth"), value: profileContent.birth },
    { label: t("profile.fields.location"), value: profileContent.location[locale] },
    { label: t("profile.fields.education"), value: profileContent.education[locale] },
  ]

  return (
    <section
      id="profile"
      aria-labelledby="profile-title"
      className="flex flex-wrap gap-x-12 gap-y-6 pt-[clamp(80px,10vw,144px)]"
    >
      <SectionHead index="01" title={t("site.nav.profile")} titleId="profile-title" />

      <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-16">
        <div className="flex flex-wrap items-start gap-x-14 gap-y-10">
          <figure className="flex max-w-[340px] flex-[1_1_260px] flex-col gap-2.5">
            <Image
              src="/profile/bang.jpg"
              alt={t("editorial.profile.photoAlt")}
              width={480}
              height={600}
              sizes="(max-width: 640px) 90vw, 340px"
              className="aspect-[4/5] w-full border border-ed-ink object-cover grayscale-[0.85] contrast-[1.05]"
            />
            <figcaption className="text-[13px] text-ed-ink-2">
              {t("editorial.profile.photoCaption")}
            </figcaption>
          </figure>

          <div className="flex min-w-0 flex-[999_1_360px] flex-col gap-8">
            <p className="font-ed-serif text-[clamp(28px,3vw,40px)] leading-[1.22] tracking-[-0.01em] text-pretty">
              <Marked text={t("hero.description")} accent={t("profile.statementAccent")} />
            </p>
            <p className={cn(ED_NOTE, "-mt-4 self-end rotate-2")}>
              {t("editorial.profile.note")}
            </p>
            <dl className="flex flex-col border-b border-ed-rule">
              {facts.map((fact) => (
                <div key={fact.label} className="flex justify-between gap-4 border-t border-ed-rule py-3">
                  <dt className="text-ed-ink-2">{fact.label}</dt>
                  <dd className="text-right tabular-nums">{fact.value}</dd>
                </div>
              ))}
            </dl>
          </div>
        </div>

        <div className="flex flex-col">
          <h3 className={cn(ED_MONO, "mb-4 font-normal")}>{t("profile.journey")}</h3>
          <ol className="flex flex-col border-b border-ed-rule">
            {experienceContent.map((item, index) => (
              <li
                key={item.id}
                className={cn(
                  "flex flex-wrap gap-x-8 gap-y-3 py-7",
                  index === 0 ? "border-t border-ed-ink" : "border-t border-ed-rule"
                )}
              >
                <p className={cn(ED_MONO, "max-w-[200px] flex-[1_1_170px] tabular-nums")}>
                  {item.period.replace("Present", now)}
                </p>
                <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-3">
                  <h4 className="font-ed-serif text-3xl leading-tight font-normal">
                    {t(`experience.items.${item.id}.company`)}{" "}
                    <span className="text-xl text-ed-ink-2">
                      · {t(`experience.items.${item.id}.role`)}
                    </span>
                  </h4>
                  <p className="max-w-[40em] text-ed-ink-2">
                    {t(`experience.items.${item.id}.summary`)}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  )
}
