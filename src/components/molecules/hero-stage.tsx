import { SkillIcon } from "@/components/atoms/skill-icon"

type HeroStageProps = {
  children: React.ReactNode
  role: string
  location: string
  stack: readonly string[]
}

/**
 * Layered hero composition — a code window behind the GitHub card and one
 * tech sticker pinned to its corner.
 */
export function HeroStage({ children, role, location, stack }: HeroStageProps) {
  const stackLiteral = stack.map((item) => `"${item}"`)

  return (
    <div className="hero-stage relative">
      <div
        data-swarm-code
        className="hero-code absolute -top-14 -left-28 z-0 hidden w-[26rem] lg:block xl:-left-64 short:-top-8"
        aria-hidden
      >
        <div className="border-3 border-border-brutal bg-card shadow-brutal">
          <div className="flex items-center gap-2 border-b-2 border-border-brutal px-3 py-2">
            <span className="size-2 bg-primary" />
            <span className="size-2 border border-foreground/40" />
            <span className="size-2 border border-foreground/40" />
            <span className="ml-2 font-mono text-[10px] text-muted-foreground">bang.config.ts</span>
          </div>
          <pre className="overflow-hidden px-4 py-3 font-mono text-[11px] leading-[1.7] xl:text-xs">
            <code>
              <span className="code-line"><span className="code-key">const</span> bang = {"{"}</span>
              <span className="code-line">  role: <span className="code-str">&quot;{role}&quot;</span>,</span>
              <span className="code-line">  stack: [{stackLiteral.map((item, index) => (
                <span key={item}>
                  <span className="code-str">{item}</span>
                  {index < stackLiteral.length - 1 ? ", " : ""}
                </span>
              ))}],</span>
              <span className="code-line">  based: <span className="code-str">&quot;{location}&quot;</span>,</span>
              <span className="code-line">  shipping: <span className="code-key">true</span>,</span>
              <span className="code-line">{"}"}<span className="terminal-caret" /></span>
            </code>
          </pre>
        </div>
      </div>

      <div className="relative z-10">
        <div data-swarm-card>{children}</div>
      </div>

      <span
        data-swarm-accessory
        className="absolute -top-5 right-6 z-20 hidden rotate-6 lg:block"
        aria-hidden
      >
        <span className="hero-sticker">
          <SkillIcon name="Next.js" className="size-4" />
          Next.js
        </span>
      </span>
    </div>
  )
}
