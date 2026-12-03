import type { Metadata } from "next"
import {
  Be_Vietnam_Pro,
  Caveat,
  Geist_Mono,
  IBM_Plex_Mono,
  Newsreader,
  Noto_Sans,
  Patrick_Hand,
} from "next/font/google"
import localFont from "next/font/local"
import { hasLocale, NextIntlClientProvider } from "next-intl"
import { getMessages, getTranslations, setRequestLocale } from "next-intl/server"
import { notFound } from "next/navigation"

import { ChatWidget } from "@/components/organisms/chat-widget"
import { ThemeProvider } from "@/components/providers/theme-provider"
import { ThemeTransition } from "@/components/providers/theme-transition"
import { GlobalLoaderProvider } from "@/components/providers/global-loader"
import { TooltipProvider } from "@/components/ui/tooltip"
import { profileContent } from "@/data/profile"
import { routing, type Locale } from "@/i18n/routing"
import { LLMS_TXT_PATH } from "@/lib/llms-txt"
import { MOTION_TIER_SCRIPT } from "@/lib/motion-tier"
import {
  getAbsoluteUrl,
  getAlternateOpenGraphLocale,
  getOgImageUrl,
  getOpenGraphLocale,
} from "@/lib/seo"
import { getSiteUrl } from "@/lib/site-url"
import { cn } from "@/lib/utils"
import "../globals.css"

// Self-hosted: building it through next/font/google failed on Vercel.
const lexendHeading = localFont({
  src: "../../fonts/Lexend-Variable.ttf",
  variable: "--font-heading",
  weight: "100 900",
  display: "swap",
  preload: false,
})

const notoSans = Noto_Sans({
  subsets: ["latin", "vietnamese"],
  variable: "--font-sans",
})

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
})

const caveatHandwriting = Caveat({
  variable: "--font-caveat",
  subsets: ["latin", "latin-ext"],
  weight: "variable",
})

// Editorial homepage faces — all four ship Vietnamese glyphs.
const newsreader = Newsreader({
  subsets: ["latin", "vietnamese"],
  variable: "--font-newsreader",
  weight: "variable",
  axes: ["opsz"],
})

const beVietnamPro = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  variable: "--font-be-vietnam",
  weight: ["400", "500", "600"],
})

const plexMono = IBM_Plex_Mono({
  subsets: ["latin", "vietnamese"],
  variable: "--font-plex-mono",
  weight: ["400", "500"],
})

const patrickHand = Patrick_Hand({
  subsets: ["latin", "vietnamese"],
  variable: "--font-patrick-hand",
  weight: "400",
})

type LayoutProps = {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }))
}

export async function generateMetadata({
  params,
}: Pick<LayoutProps, "params">): Promise<Metadata> {
  const { locale: localeParam } = await params

  if (!hasLocale(routing.locales, localeParam)) {
    return {}
  }

  const locale = localeParam as Locale
  const t = await getTranslations({ locale, namespace: "metadata" })
  const siteUrl = getSiteUrl()
  const ogImageUrl = getOgImageUrl(locale)
  const authorName = profileContent.name[locale]

  return {
    metadataBase: siteUrl,
    title: {
      default: t("title"),
      template: t("titleTemplate"),
    },
    description: t("description"),
    keywords: t("keywords"),
    authors: [{ name: authorName, url: siteUrl }],
    creator: authorName,
    publisher: authorName,
    category: "technology",
    robots: {
      index: true,
      follow: true,
      googleBot: {
        index: true,
        follow: true,
        "max-video-preview": -1,
        "max-image-preview": "large",
        "max-snippet": -1,
      },
    },
    openGraph: {
      type: "website",
      siteName: t("ogSiteName"),
      locale: getOpenGraphLocale(locale),
      alternateLocale: [getAlternateOpenGraphLocale(locale)],
      title: t("title"),
      description: t("description"),
      images: [
        {
          url: ogImageUrl,
          width: 1200,
          height: 630,
          alt: t("title"),
          type: "image/png",
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: t("title"),
      description: t("description"),
      images: [ogImageUrl],
    },
  }
}

export default async function LocaleLayout({ children, params }: LayoutProps) {
  const { locale } = await params

  if (!hasLocale(routing.locales, locale)) {
    notFound()
  }

  setRequestLocale(locale)
  const messages = await getMessages()

  return (
    <html
      lang={locale}
      suppressHydrationWarning
      className={cn(
        "h-full",
        "antialiased",
        geistMono.variable,
        "font-sans",
        notoSans.variable,
        lexendHeading.variable,
        caveatHandwriting.variable,
        newsreader.variable,
        beVietnamPro.variable,
        plexMono.variable,
        patrickHand.variable
      )}
    >
      <head>
        {/* Resolve the motion tier before first paint — see lib/motion-tier. */}
        <script dangerouslySetInnerHTML={{ __html: MOTION_TIER_SCRIPT }} />
        <link rel="describedby" href={getAbsoluteUrl(LLMS_TXT_PATH)} />
        <link
          rel="alternate"
          type="text/markdown"
          href={getAbsoluteUrl(LLMS_TXT_PATH)}
        />
      </head>
      <body className="min-h-full">
        <ThemeProvider
          attribute="class"
          defaultTheme="light"
          enableSystem
          disableTransitionOnChange
        >
          <ThemeTransition>
            <TooltipProvider delay={200}>
              <NextIntlClientProvider messages={messages}>
                <GlobalLoaderProvider>{children}</GlobalLoaderProvider>
                <ChatWidget />
              </NextIntlClientProvider>
            </TooltipProvider>
          </ThemeTransition>
        </ThemeProvider>
      </body>
    </html>
  )
}
