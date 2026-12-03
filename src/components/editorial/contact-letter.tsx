"use client"

import { useTranslations } from "next-intl"
import { useState } from "react"

import { contactLinks } from "@/data/contact"

const INTENTS = ["fulltime", "freelance", "collab"] as const
type Intent = (typeof INTENTS)[number]

const FIELD =
  "border-0 border-b-2 bg-transparent px-1 text-ed-cover-ink [font:inherit] outline-none placeholder:text-ed-cover-ink/55"

/** A fill-in-the-blank letter that composes the email as you type. */
export function ContactLetter() {
  const t = useTranslations()
  const [intent, setIntent] = useState<Intent>("fulltime")
  const [product, setProduct] = useState("")
  const [name, setName] = useState("")

  const productText = product.trim()
  const subject = productText
    ? t("editorial.contact.subjectFor", { product: productText })
    : t("contact.mailSubject")
  const body = [
    t("contact.greeting"),
    "",
    t(`contact.bodyIntent.${intent}`),
    t("contact.bodyClose"),
    "",
    name.trim() || t("contact.signName"),
  ].join("\n")
  const mailto = `mailto:${contactLinks.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

  return (
    <div className="flex flex-col gap-10">
      <form
        className="font-ed-serif text-[clamp(24px,2.6vw,34px)] leading-[1.7]"
        onSubmit={(event) => {
          event.preventDefault()
          window.location.href = mailto
        }}
      >
        {t("editorial.contact.lead")}{" "}
        <label>
          <span className="sr-only">{t("contact.stepIntent")}</span>
          <select
            value={intent}
            onChange={(event) => setIntent(event.target.value as Intent)}
            className={`${FIELD} max-w-full cursor-pointer rounded-none border-ed-marker`}
          >
            {INTENTS.map((key) => (
              <option key={key} value={key} className="bg-ed-paper text-ed-ink">
                {t(`editorial.contact.intents.${key}`)}
              </option>
            ))}
          </select>
        </label>{" "}
        {t("editorial.contact.for")}{" "}
        <label>
          <span className="sr-only">{t("editorial.contact.productLabel")}</span>
          <input
            type="text"
            value={product}
            onChange={(event) => setProduct(event.target.value)}
            placeholder={t("editorial.contact.productPlaceholder")}
            className={`${FIELD} w-[11em] max-w-full border-ed-cover-ink/50`}
          />
        </label>
        . {t("editorial.contact.iam")}{" "}
        <label>
          <span className="sr-only">{t("editorial.contact.nameLabel")}</span>
          <input
            type="text"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder={t("editorial.contact.namePlaceholder")}
            autoComplete="name"
            className={`${FIELD} w-[7em] max-w-full border-ed-cover-ink/50`}
          />
        </label>
        .
      </form>

      <div className="flex flex-wrap items-end gap-x-10 gap-y-6">
        <div className="flex min-w-0 flex-[999_1_420px] flex-col gap-2 bg-ed-paper px-6 py-5 font-ed-mono text-[13px] text-ed-ink">
          <p className="text-ed-ink-2">{t("contact.newMessage")}</p>
          <p className="border-t border-ed-rule pt-2">
            <span className="text-ed-ink-2">{t("contact.to")}:</span> {contactLinks.email}
          </p>
          <p>
            <span className="text-ed-ink-2">{t("contact.subject")}:</span> {subject}
          </p>
          <p className="border-t border-ed-rule pt-2 font-ed-sans text-[15px] whitespace-pre-line">
            {body}
          </p>
        </div>
        <div className="flex flex-[1_1_260px] flex-col items-start gap-3">
          <a
            href={mailto}
            className="inline-flex min-h-12 items-center gap-2.5 bg-ed-cover-ink px-6 font-medium whitespace-nowrap text-ed-cover no-underline transition-opacity hover:opacity-85"
          >
            {t("editorial.contact.open")} ↗
          </a>
          <p className="-rotate-2 font-ed-hand text-[22px] leading-tight text-ed-cover-red">
            {t("editorial.contact.note")}
          </p>
        </div>
      </div>
    </div>
  )
}
