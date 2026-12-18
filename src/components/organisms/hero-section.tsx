import { Suspense } from "react"
import { ArrowDownRight, ArrowUpRight } from "lucide-react"
import { getTranslations } from "next-intl/server"

import {
  CurrentGithubPreview,
  CurrentGithubPreviewSkeleton,
  GithubProof,
  GithubProofSkeleton,
} from "@/components/molecules/github-proof"
import { ScrambleText } from "@/components/atoms/scramble-text"
import { SplitWords } from "@/components/atoms/split-words"
import { TiltStage } from "@/components/atoms/tilt-stage"
import { HeroReveal } from "@/components/molecules/hero-reveal"
import { HeroStage } from "@/components/molecules/hero-stage"
import { TransitionLink } from "@/components/molecules/transition-link"
import { Button } from "@/components/ui/button"
import { resumeLinks } from "@/data/resume"
import { VIEWPORT_SECTION } from "@/data/site"

export async function HeroSection() {
  const t = await getTranslations("hero")
  const currentFocus = t.raw("currently.exploringItems") as string[]
  const headline = t("headline")
  const accent = t("headlineAccent")
  const accentAt = headline.indexOf(accent)

  return (
    <section
      id="about"
      data-screen
      className={`page-section box-border scroll-mt-0 lg:grid-rows-[minmax(0,1fr)] ${VIEWPORT_SECTION}`}
    >
      <HeroReveal className="col-span-10 grid min-h-0 grid-cols-10 grid-rows-[minmax(0,1fr)_auto] gap-x-[var(--page-col-gap)] gap-y-6 px-0 pt-5 pb-8 sm:pt-8 sm:pb-12 lg:gap-y-4 lg:pt-[calc(var(--site-dock-height)+var(--site-dock-offset)+0.5rem)] lg:pb-5">
        <div className="relative col-span-10 grid min-h-0 grid-cols-10 content-start gap-x-[var(--page-col-gap)] gap-y-6 lg:content-center-safe">
          <div className="hero-intro col-span-full grid content-center lg:contents">
            <div className="hero-copy grid min-w-0 content-center-safe gap-y-5 sm:gap-y-8 short:gap-y-5 lg:col-span-5">
              <div className="grid gap-4 short:gap-3 sm:gap-5">
                <div
                  data-hero-reveal
                  className="flex flex-wrap items-center gap-x-2 gap-y-2 sm:gap-x-4"
                >
                  <p className="system-label flex items-center gap-2 text-foreground">
                    <span className="size-1.5 rounded-full bg-primary shadow-[0_0_10px_var(--primary)]" aria-hidden />
                    01 / {t("identityLabel")}
                  </p>
                  <span className="h-px w-6 bg-border sm:w-10" aria-hidden />
                  <ScrambleText
                    text={t("name")}
                    className="inline-block font-mono text-xs text-muted-foreground"
                  />
                </div>

                <h1 data-hero-headline className="hero-headline relative isolate max-w-[15ch]">
                  {accentAt < 0 ? (
                    <SplitWords text={headline} />
                  ) : (
                    <>
                      <SplitWords text={headline.slice(0, accentAt)} />{" "}
                      <span className="hero-mark">
                        <span data-hero-mark className="hero-mark-fill" aria-hidden />
                        <SplitWords text={accent} />
                      </span>
                      <SplitWords text={headline.slice(accentAt + accent.length)} />
                    </>
                  )}
                </h1>

                <p
                  data-hero-reveal
                  className="max-w-2xl text-sm leading-relaxed text-muted-foreground sm:text-base"
                >
                  {t("positioning")}
                </p>
              </div>

              <div data-hero-reveal className="hero-actions flex flex-wrap gap-2 sm:gap-3">
                <span className="inline-flex">
                  <Button
                    data-magnetic
                    className="group min-h-11 px-3 sm:px-5"
                    nativeButton={false}
                    render={<a href="#projects" />}
                  >
                    {t("cta")}
                    <ArrowDownRight
                      className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:translate-y-0.5 motion-reduce:transition-none"
                      aria-hidden
                    />
                  </Button>
                </span>
                <span className="inline-flex">
                  <Button
                    variant="outline"
                    data-magnetic
                    className="group min-h-11 px-3 sm:px-5"
                    nativeButton={false}
                    render={<TransitionLink href={resumeLinks.pagePath} />}
                  >
                    {t("ctaResume")}
                    <ArrowUpRight
                      className="size-4 transition-transform duration-150 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 motion-reduce:transition-none"
                      aria-hidden
                    />
                  </Button>
                </span>
              </div>

              <div
                data-hero-reveal
                className="flex flex-wrap items-center gap-x-5 gap-y-1 font-mono text-[11px] sm:gap-y-2 sm:text-xs"
              >
                <span className="flex items-center gap-2 text-foreground">
                  <span className="size-2 bg-primary" aria-hidden />
                  {t("availability")}
                </span>
                <span className="text-muted-foreground">{t("location")}</span>
                <a
                  href="#profile"
                  className="ml-auto hidden items-center gap-2 text-muted-foreground transition-colors hover:text-foreground lg:flex"
                >
                  <span className="scroll-cue-line h-6 w-px bg-border" aria-hidden />
                  {t("scrollCue")}
                </a>
              </div>
            </div>
            <HeroStage />
          </div>

          <div className="col-span-10 lg:col-span-4 lg:col-start-7 lg:self-center xl:col-span-3 xl:col-start-8 short:[&_aside]:min-h-0 short:[&_aside]:gap-4">
            <TiltStage maxTilt={5.5}>
              <Suspense fallback={<GithubProofSkeleton label={t("github.loading")} />}>
                <GithubProof />
              </Suspense>
            </TiltStage>
          </div>
        </div>

        <section
          aria-labelledby="currently-title"
          data-hero-reveal
          className="col-span-10 grid grid-cols-10 gap-x-[var(--page-col-gap)] gap-y-4 border-t border-border pt-5 short:pt-4 sm:gap-y-5 sm:pt-6"
        >
          <header className="col-span-10 flex flex-wrap items-baseline justify-between gap-2 lg:col-span-2 lg:block short:hidden">
            <p id="currently-title" className="system-label text-foreground">
              02 / {t("currently.label")}
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground lg:mt-2 lg:max-w-36 short:hidden">
              {t("currently.note")}
            </p>
          </header>

          <div
            data-spotlight
            className="studio-panel studio-reticle col-span-10 grid overflow-hidden rounded-[var(--radius)] lg:col-span-8 short:col-span-10 lg:grid-cols-[minmax(14rem,1fr)_minmax(0,3fr)]"
          >
            <div className="relative grid content-center gap-3 border-b border-border p-4 sm:p-5 short:py-3 lg:border-r lg:border-b-0">
              <span
                className="absolute inset-y-0 left-0 w-1 bg-primary"
                aria-hidden
              />
              <p className="system-label">
                01 / {t("currently.roleLabel")}
              </p>
              <p className="font-heading text-lg font-semibold tracking-tight text-foreground sm:text-xl">
                {t("currently.roleValue")}
              </p>
              <p className="max-w-lg text-sm leading-relaxed text-muted-foreground short:hidden">
                {t("currently.mission")}
              </p>
            </div>

            <div className="current-facts grid grid-cols-2 lg:grid-cols-4">
              <div className="grid content-start gap-2 p-4 sm:p-5 short:py-3">
                <p className="system-label">
                  02 / {t("currently.stackLabel")}
                </p>
                <p className="currently-value">{t("currently.stackValue")}</p>
              </div>
              <div className="border-l border-border">
                <Suspense
                  fallback={
                    <CurrentGithubPreviewSkeleton
                      label={t("currently.githubLabel")}
                      value={t("currently.githubValue")}
                    />
                  }
                >
                  <CurrentGithubPreview />
                </Suspense>
              </div>
              <div className="grid content-start gap-2 border-t border-border p-4 sm:p-5 short:py-3 lg:border-t-0 lg:border-l">
                <p className="system-label">
                  04 / {t("currently.aiLabel")}
                </p>
                <p className="currently-value">{currentFocus.join(" · ")}</p>
              </div>
              <div className="grid content-start gap-2 border-t border-l border-border p-4 sm:p-5 short:py-3 lg:border-t-0">
                <p className="system-label">
                  05 / {t("currently.basedLabel")}
                </p>
                <p className="currently-value">{t("currently.basedValue")}</p>
              </div>
            </div>
          </div>
        </section>
      </HeroReveal>
    </section>
  )
}
