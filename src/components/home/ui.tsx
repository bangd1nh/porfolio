import { cn } from "@/lib/utils"

export const CONTAINER = "mx-auto w-full max-w-[1440px] px-[clamp(16px,3.4vw,48px)]"

/** Small uppercase mono label, used for meta lines and table headings. */
export const MONO = "font-home-mono text-xs uppercase tracking-[0.04em]"

/** Outlined pill that names a section. */
export function Tag({
  children,
  dark = false,
  className,
}: {
  children: React.ReactNode
  dark?: boolean
  className?: string
}) {
  return (
    <p
      className={cn(
        MONO,
        "inline-flex self-start rounded-[6px] border px-2 py-[3px] font-medium",
        dark ? "border-home-light/60" : "border-home-text",
        className
      )}
    >
      {children}
    </p>
  )
}

/** Headline in two tones: the claim, then a quieter continuation. */
export function TwoTone({ lead, tail }: { lead: string; tail: string }) {
  return (
    <>
      {lead} <span className="text-home-grey">{tail}</span>
    </>
  )
}
