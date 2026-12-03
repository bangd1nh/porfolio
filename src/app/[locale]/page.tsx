import type { Metadata } from "next"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { JsonLd } from "@/components/atoms/json-ld"
import { Contact } from "@/components/home/contact"
import { Hero } from "@/components/home/hero"
import { Profile } from "@/components/home/profile"
import { Projects } from "@/components/home/projects"
import { Signal } from "@/components/home/signal"
import { Stack } from "@/components/home/stack"
import { routing, type Locale } from "@/i18n/routing"
import { buildPageMetadata, getHomeJsonLd } from "@/lib/seo"

type PageProps = {
  params: Promise<{ locale: string }>
}

export async function generateMetadata({
  params,
}: PageProps): Promise<Metadata> {
  const { locale: localeParam } = await params

  if (!hasLocale(routing.locales, localeParam)) {
    return {}
  }

  const locale = localeParam as Locale
  const t = await getTranslations({ locale, namespace: "metadata" })

  return buildPageMetadata({
    locale,
    path: "/",
    title: t("title"),
    description: t("description"),
    isAbsoluteTitle: true,
  })
}

export default async function HomePage({ params }: PageProps) {
  const { locale: localeParam } = await params

  if (!hasLocale(routing.locales, localeParam)) {
    notFound()
  }

  const locale = localeParam as Locale
  setRequestLocale(locale)
  const t = await getTranslations({ locale, namespace: "metadata" })

  return (
    <div className="home min-h-full text-[17px] leading-[1.55]">
      <JsonLd data={getHomeJsonLd(locale, t("ogSiteName"))} />
      <main>
        <Hero />
        <Profile />
        <Projects />
        <Signal />
        <Stack />
        <Contact />
      </main>
    </div>
  )
}
