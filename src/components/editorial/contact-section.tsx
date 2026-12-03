import { getTranslations } from "next-intl/server"

import { ContactLetter } from "@/components/editorial/contact-letter"
import { LocalTime } from "@/components/editorial/local-time"
import { ED_CONTAINER } from "@/components/editorial/section-head"
import { TransitionLink } from "@/components/molecules/transition-link"
import { contactLinks } from "@/data/contact"
import { resumeLinks } from "@/data/resume"

const LABEL = "font-ed-mono text-xs text-ed-cover-ink-2"

/** § 04: the back cover — the letter, the channels and the colophon. */
export async function ContactSection() {
  const t = await getTranslations()
  const year = new Date().getFullYear()
  const phone = contactLinks.phone.replace(/^(\d{4})(\d{3})(\d{3})$/, "$1 $2 $3")

  return (
    <section
      id="contact"
      aria-labelledby="contact-title"
      className="ed-cover mt-[clamp(80px,10vw,144px)] bg-ed-cover text-ed-cover-ink"
    >
      <div className={`${ED_CONTAINER} flex flex-col gap-14 pt-[clamp(64px,8vw,112px)] pb-10`}>
        <div className="flex flex-wrap gap-x-12 gap-y-6">
          <p className="max-w-[220px] flex-[1_1_160px] font-ed-mono text-[13px] text-ed-cover-red">
            § 04 — {t("site.nav.contact")}
          </p>
          <div className="flex min-w-0 flex-[999_1_560px] flex-col gap-10">
            <h2
              id="contact-title"
              className="font-ed-serif text-[clamp(44px,6vw,88px)] leading-[1.02] font-normal tracking-[-0.025em]"
            >
              {t("contact.startConversation")}.
            </h2>
            <ContactLetter />
          </div>
        </div>

        <dl className="flex flex-wrap gap-x-12 gap-y-2 border-t border-ed-cover-ink/25">
          <div className="flex flex-col gap-1 pt-5">
            <dt className={LABEL}>{t("contact.email")}</dt>
            <dd className="[overflow-wrap:anywhere]">
              <a href={`mailto:${contactLinks.email}`}>{contactLinks.email}</a>
            </dd>
          </div>
          <div className="flex flex-col gap-1 pt-5">
            <dt className={LABEL}>{t("contact.phone")}</dt>
            <dd className="tabular-nums">
              <a href={`tel:${contactLinks.phone}`}>{phone}</a>
            </dd>
          </div>
          <div className="flex flex-col gap-1 pt-5">
            <dt className={LABEL}>{t("contact.github")}</dt>
            <dd>
              <a href={contactLinks.github} target="_blank" rel="noopener noreferrer">
                {contactLinks.github.replace(/^https:\/\//, "")}
              </a>
            </dd>
          </div>
          <div className="flex flex-col gap-1 pt-5">
            <dt className={LABEL}>{t("contact.resume")}</dt>
            <dd>
              <TransitionLink href={resumeLinks.pagePath}>{t("contact.viewResume")} ↗</TransitionLink>
            </dd>
          </div>
          <div className="flex flex-col gap-1 pt-5">
            <dt className={LABEL}>{t("contact.localTime")}</dt>
            <dd>
              <LocalTime />
            </dd>
          </div>
        </dl>

        <footer className="flex flex-wrap justify-between gap-x-6 gap-y-2 border-t-[3px] border-double border-ed-cover-ink/40 pt-6 font-ed-mono text-xs text-ed-cover-ink-2">
          <span>{t("editorial.footer.copyright", { year })}</span>
          <span>{t("editorial.footer.colophon")}</span>
        </footer>
      </div>
    </section>
  )
}
