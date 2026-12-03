import { getTranslations } from "next-intl/server"

import { ContactActions } from "@/components/home/contact-actions"
import { LocalTime } from "@/components/home/local-time"
import { CONTAINER, MONO, Tag, TwoTone } from "@/components/home/ui"
import { TransitionLink } from "@/components/molecules/transition-link"
import { contactLinks } from "@/data/contact"
import { resumeLinks } from "@/data/resume"
import { cn } from "@/lib/utils"

const ROW = "flex justify-between gap-4 border-t border-home-text/14 py-3.5"
const LABEL = cn(MONO, "text-home-muted")

/** Contact on a cream sheet over the dark stack, then the footer. */
export async function Contact() {
  const t = await getTranslations()
  const year = new Date().getFullYear()
  const phone = contactLinks.phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")

  return (
    <div className="bg-home-ink">
      <section id="contact" aria-labelledby="contact-title" className="rounded-t-[40px] bg-home-cream">
        <div className={cn(CONTAINER, "flex flex-wrap items-end gap-x-16 gap-y-12 py-[clamp(72px,8vw,112px)]")}>
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-7">
            <Tag>{t("home.contact.tag")}</Tag>
            <h2
              id="contact-title"
              className="text-[clamp(44px,6vw,84px)] leading-[1.02] font-medium tracking-[-0.035em] text-balance"
            >
              <TwoTone lead={`${t("contact.startConversation")}.`} tail={t("home.contact.tail")} />
            </h2>
            <ContactActions />
          </div>
          <dl className="flex max-w-[420px] flex-[1_1_320px] flex-col border-b border-home-text/14">
            <div className={ROW}>
              <dt className={LABEL}>{t("contact.phone")}</dt>
              <dd className="tabular-nums">
                <a href={`tel:${contactLinks.phone}`} className="no-underline hover:underline">
                  {phone}
                </a>
              </dd>
            </div>
            <div className={ROW}>
              <dt className={LABEL}>{t("contact.github")}</dt>
              <dd>
                <a href={contactLinks.github} target="_blank" rel="noopener noreferrer" className="no-underline hover:underline">
                  {contactLinks.github.replace(/^https:\/\/github\.com\//, "")} ↗
                </a>
              </dd>
            </div>
            <div className={ROW}>
              <dt className={LABEL}>{t("contact.resume")}</dt>
              <dd>
                <TransitionLink href={resumeLinks.pagePath} className="no-underline hover:underline">
                  {t("contact.viewResume")} ↗
                </TransitionLink>
              </dd>
            </div>
            <div className={ROW}>
              <dt className={LABEL}>{t("contact.localTime")}</dt>
              <dd>
                <LocalTime />
              </dd>
            </div>
          </dl>
        </div>
      </section>

      <footer className={cn(CONTAINER, "overflow-hidden pt-14 pb-7 text-home-light")}>
        <p aria-hidden className="home-display text-[clamp(64px,13vw,210px)] leading-[0.85] whitespace-nowrap text-home-card uppercase">
          {t("site.name")}
        </p>
        <div className={cn(MONO, "mt-7 flex flex-wrap justify-between gap-x-6 gap-y-2 text-home-grey")}>
          <span>{t("home.footer.copyright", { year })}</span>
          <span>{t("home.footer.builtWith")}</span>
        </div>
      </footer>
    </div>
  )
}
