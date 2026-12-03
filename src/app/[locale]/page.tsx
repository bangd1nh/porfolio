import type { Metadata } from "next"
import { hasLocale } from "next-intl"
import { getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { JsonLd } from "@/components/atoms/json-ld"
import { ContactSection } from "@/components/editorial/contact-section"
import { Cover } from "@/components/editorial/cover"
import { Masthead } from "@/components/editorial/masthead"
import { ProfileSection } from "@/components/editorial/profile-section"
import { ProjectsSection } from "@/components/editorial/projects-section"
import { ED_CONTAINER } from "@/components/editorial/section-head"
import { StackSection } from "@/components/editorial/stack-section"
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
    <div className="ed min-h-full text-[17px] leading-relaxed">
      <JsonLd data={getHomeJsonLd(locale, t("ogSiteName"))} />
      <Masthead />
      <main className={ED_CONTAINER}>
        <Cover />
        <ProfileSection />
        <ProjectsSection />
        <StackSection />
      </main>
      <ContactSection />
    </div>
  )
}
