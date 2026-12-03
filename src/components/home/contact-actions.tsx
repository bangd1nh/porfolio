"use client"

import { Check, Copy } from "lucide-react"
import { useTranslations } from "next-intl"
import { useEffect, useState } from "react"

import { MONO } from "@/components/home/ui"
import { contactLinks } from "@/data/contact"
import { cn } from "@/lib/utils"

const INTENTS = ["fulltime", "freelance", "collab"] as const
type Intent = (typeof INTENTS)[number]

/** Pick what you are after; the email button composes the message for it. */
export function ContactActions() {
  const t = useTranslations()
  const [intent, setIntent] = useState<Intent>("fulltime")
  const [copied, setCopied] = useState(false)

  useEffect(() => {
    if (!copied) return
    const id = window.setTimeout(() => setCopied(false), 1800)
    return () => window.clearTimeout(id)
  }, [copied])

  const body = [t("contact.greeting"), "", t(`contact.bodyIntent.${intent}`), t("contact.bodyClose")].join("\n")
  const mailto = `mailto:${contactLinks.email}?subject=${encodeURIComponent(t("contact.mailSubject"))}&body=${encodeURIComponent(body)}`

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(contactLinks.email)
      setCopied(true)
    } catch {
      setCopied(false)
    }
  }

  return (
    <div className="flex flex-col gap-3">
      <div
        role="group"
        aria-label={t("home.contact.intentLabel")}
        className={cn(MONO, "inline-flex self-start rounded-[8px] border border-home-text/25 p-[3px]")}
      >
        {INTENTS.map((key) => (
          <button
            key={key}
            type="button"
            aria-pressed={intent === key}
            onClick={() => setIntent(key)}
            className={cn(
              "min-h-[34px] cursor-pointer rounded-[6px] px-3 uppercase transition-colors",
              intent === key ? "bg-home-text text-home-cream" : "hover:bg-home-text/5"
            )}
          >
            {t(`home.contact.intents.${key}`)}
          </button>
        ))}
      </div>
      <div className="flex flex-wrap gap-2.5">
        <a
          href={mailto}
          className="inline-flex min-h-12 items-center gap-2 rounded-[8px] bg-home-text px-5 font-medium text-home-cream no-underline transition-opacity hover:opacity-90"
        >
          {t("home.contact.send")} · {t(`home.contact.intents.${intent}`)} ↗
        </a>
        <div className="inline-flex min-h-12 max-w-full items-center gap-3 rounded-[8px] border border-home-text/25 pr-2 pl-4 font-home-mono text-[13px]">
          <span className="truncate">
            <span aria-hidden className="text-home-grey">
              ${" "}
            </span>
            mail {contactLinks.email}
          </span>
          <button
            type="button"
            onClick={copyEmail}
            aria-label={copied ? t("home.contact.copied") : t("home.contact.copy")}
            className="grid size-9 shrink-0 cursor-pointer place-items-center rounded-[6px] bg-home-text/5 transition-colors hover:bg-home-text/10"
          >
            {copied ? <Check className="size-4" aria-hidden /> : <Copy className="size-4" aria-hidden />}
          </button>
          <span aria-live="polite" className="sr-only">
            {copied ? t("home.contact.copied") : ""}
          </span>
        </div>
      </div>
    </div>
  )
}
