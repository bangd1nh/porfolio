import { cn } from "@/lib/utils"

export const ED_CONTAINER = "mx-auto w-full max-w-[1240px] px-[clamp(20px,5vw,64px)]"

/** Small mono label used for figure numbers, meta and table headings. */
export const ED_MONO = "font-ed-mono text-[13px] leading-normal text-ed-ink-2"

/** Red-pen margin note. */
export const ED_NOTE = "font-ed-hand text-2xl leading-tight text-ed-red"

/** Margin column of a numbered section: "§ 01" over its title. */
export function SectionHead({
  index,
  title,
  titleId,
  children,
  className,
}: {
  index: string
  title: string
  titleId: string
  children?: React.ReactNode
  className?: string
}) {
  return (
    <div className={cn("flex max-w-[220px] flex-[1_1_160px] flex-col gap-2", className)}>
      <p className="font-ed-mono text-[13px] text-ed-red">§ {index}</p>
      <h2 id={titleId} className="font-ed-serif text-[32px] leading-tight font-normal">
        {title}
      </h2>
      {children}
    </div>
  )
}

/** Splits `text` around `accent` and wraps the accent in the highlighter. */
export function Marked({ text, accent }: { text: string; accent: string }) {
  const at = text.indexOf(accent)
  if (!accent || at < 0) return <>{text}</>
  return (
    <>
      {text.slice(0, at)}
      <span className="ed-marker">{accent}</span>
      {text.slice(at + accent.length)}
    </>
  )
}
