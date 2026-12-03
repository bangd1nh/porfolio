"use client"

import { MessageCircle, SendHorizontal, X } from "lucide-react"
import { useLocale, useTranslations } from "next-intl"
import { useEffect, useId, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import {
  CHAT_API_URL,
  CHAT_LIMITS,
  TURNSTILE_HEADER,
  TURNSTILE_SITE_KEY,
  type ChatStreamEvent,
  type ChatTurn,
} from "@/lib/chat/contract"
import { useTurnstile } from "@/lib/chat/use-turnstile"
import { cn } from "@/lib/utils"

const SUGGESTION_KEYS = ["uctalent", "stack", "contact"] as const

type ChatError = "unavailable" | "refused" | "rateLimited" | "challenge"

async function readStream(
  response: Response,
  onDelta: (text: string) => void
): Promise<ChatError | null> {
  if (!response.body) return "unavailable"
  const reader = response.body.getReader()
  const decoder = new TextDecoder()
  let buffer = ""

  for (;;) {
    const { done, value } = await reader.read()
    if (done) return null
    buffer += decoder.decode(value, { stream: true })
    const lines = buffer.split("\n")
    buffer = lines.pop() ?? ""
    for (const line of lines) {
      if (!line) continue
      const event = JSON.parse(line) as ChatStreamEvent
      if (event.type === "delta") onDelta(event.text)
      if (event.type === "error") return event.code
    }
  }
}

const OPEN_EVENT = "portfolio:open-chat"

/** Opens the chat panel from anywhere on the page (e.g. a nav button). */
export function openChat() {
  window.dispatchEvent(new Event(OPEN_EVENT))
}

/** Floating "ask about Bang" assistant backed by the portfolio-chat service. */
export function ChatWidget() {
  if (!CHAT_API_URL) return null
  return <ChatPanel />
}

function ChatPanel() {
  const t = useTranslations("chat")
  const [open, setOpen] = useState(false)
  const [turns, setTurns] = useState<ChatTurn[]>([])
  const [input, setInput] = useState("")
  const [pending, setPending] = useState(false)
  const [error, setError] = useState<ChatError | null>(null)
  const panelId = useId()
  const listRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const abortRef = useRef<AbortController | null>(null)
  const { containerRef: turnstileRef, getToken } = useTurnstile({
    siteKey: TURNSTILE_SITE_KEY,
    active: open,
    language: useLocale(),
  })

  useEffect(() => {
    const onOpen = () => setOpen(true)
    window.addEventListener(OPEN_EVENT, onOpen)
    return () => window.removeEventListener(OPEN_EVENT, onOpen)
  }, [])

  useEffect(() => {
    if (!open) return
    inputRef.current?.focus()
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false)
    }
    window.addEventListener("keydown", onKeyDown)
    return () => window.removeEventListener("keydown", onKeyDown)
  }, [open])

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight })
  }, [turns, pending, error])

  useEffect(() => () => abortRef.current?.abort(), [])

  async function ask(question: string) {
    const text = question.trim().slice(0, CHAT_LIMITS.maxCharsPerTurn)
    if (!text || pending) return

    const history: ChatTurn[] = [...turns, { role: "user", content: text }]
    setTurns([...history, { role: "assistant", content: "" }])
    setInput("")
    setError(null)
    setPending(true)

    const controller = new AbortController()
    abortRef.current = controller
    let failure: ChatError | null = null

    try {
      // Without a token the request still goes out; the service decides.
      const token = await getToken()
      const headers: Record<string, string> = { "Content-Type": "application/json" }
      if (token) headers[TURNSTILE_HEADER] = token

      const response = await fetch(`${CHAT_API_URL}/api/chat`, {
        method: "POST",
        headers,
        body: JSON.stringify({ messages: history.slice(-CHAT_LIMITS.maxTurns) }),
        signal: controller.signal,
      })
      if (response.status === 429) {
        failure = "rateLimited"
      } else if (response.status === 403) {
        failure = "challenge"
      } else if (!response.ok) {
        failure = "unavailable"
      } else {
        failure = await readStream(response, (delta) =>
          setTurns((current) => {
            const next = [...current]
            const last = next.at(-1)
            if (last?.role === "assistant") {
              next[next.length - 1] = { ...last, content: last.content + delta }
            }
            return next
          })
        )
      }
    } catch {
      if (!controller.signal.aborted) failure = "unavailable"
    } finally {
      setPending(false)
      abortRef.current = null
    }

    if (failure) {
      setError(failure)
      // A refusal can arrive after some text: never keep that partial answer.
      // Other failures keep a partial answer, else drop the pair for a retry.
      const refused = failure === "refused"
      setTurns((current) =>
        !refused && current.at(-1)?.content ? current : current.slice(0, -2)
      )
      if (!refused) setInput((current) => current || text)
    }
  }

  return (
    <div className="fixed right-4 bottom-28 z-[105] grid justify-items-end gap-3 lg:right-6 lg:bottom-6 print:hidden">
      {open ? (
        <section
          id={panelId}
          role="dialog"
          aria-label={t("title")}
          className="grid h-[min(32rem,calc(100dvh-12rem))] w-[min(24rem,calc(100vw-2rem))] lg:h-[min(32rem,calc(100dvh-7rem))] grid-rows-[auto_minmax(0,1fr)_auto] border-3 border-border-brutal bg-card shadow-brutal"
        >
          <header className="flex items-start justify-between gap-3 border-b-3 border-border-brutal bg-primary px-4 py-3 text-primary-foreground">
            <div className="grid gap-0.5">
              <h2 className="font-heading text-base leading-tight">{t("title")}</h2>
              <p className="text-xs opacity-80">{t("subtitle")}</p>
            </div>
            <Button
              variant="ghost"
              size="icon-sm"
              aria-label={t("close")}
              onClick={() => setOpen(false)}
              className="text-primary-foreground hover:bg-transparent hover:opacity-70"
            >
              <X />
            </Button>
          </header>

          <div
            ref={listRef}
            aria-live="polite"
            className="grid content-start gap-3 overflow-y-auto overscroll-contain px-4 py-4 text-sm"
          >
            <p className="max-w-[85%] border-2 border-border-brutal bg-muted px-3 py-2">
              {t("greeting")}
            </p>

            {turns.map((turn, index) =>
              turn.content ? (
                <p
                  key={index}
                  className={cn(
                    "max-w-[85%] border-2 border-border-brutal px-3 py-2 break-words whitespace-pre-wrap",
                    turn.role === "user"
                      ? "justify-self-end bg-primary text-primary-foreground"
                      : "bg-muted"
                  )}
                >
                  {turn.content}
                </p>
              ) : null
            )}

            {pending && !turns.at(-1)?.content ? (
              <p className="text-xs text-muted-foreground">{t("thinking")}</p>
            ) : null}

            {error ? (
              <p role="alert" className="text-xs text-destructive">
                {t(`errors.${error}`)}
              </p>
            ) : null}

            {turns.length === 0 ? (
              <div className="grid justify-items-start gap-2">
                {SUGGESTION_KEYS.map((key) => (
                  <Button
                    key={key}
                    variant="outline"
                    size="xs"
                    onClick={() => ask(t(`suggestions.${key}`))}
                    className="h-auto max-w-full py-1.5 text-left tracking-normal whitespace-normal normal-case"
                  >
                    {t(`suggestions.${key}`)}
                  </Button>
                ))}
              </div>
            ) : null}
          </div>

          <form
            className="grid grid-cols-[minmax(0,1fr)_auto] gap-2 border-t-3 border-border-brutal p-3"
            onSubmit={(event) => {
              event.preventDefault()
              void ask(input)
            }}
          >
            {/* Turnstile shows here only when Cloudflare needs an interaction. */}
            <div ref={turnstileRef} className="col-span-2 empty:hidden" />
            <textarea
              ref={inputRef}
              value={input}
              rows={1}
              maxLength={CHAT_LIMITS.maxCharsPerTurn}
              placeholder={t("placeholder")}
              aria-label={t("placeholder")}
              onChange={(event) => setInput(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !event.shiftKey) {
                  event.preventDefault()
                  void ask(input)
                }
              }}
              className="max-h-28 min-h-9 resize-none border-2 border-border-brutal bg-background px-3 py-2 text-sm outline-none focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-ring"
            />
            <Button
              type="submit"
              size="icon-sm"
              aria-label={t("send")}
              disabled={pending || !input.trim()}
            >
              <SendHorizontal />
            </Button>
          </form>
        </section>
      ) : null}

      <Button
        size="icon"
        aria-label={open ? t("close") : t("open")}
        aria-expanded={open}
        aria-controls={open ? panelId : undefined}
        onClick={() => setOpen((value) => !value)}
      >
        {open ? <X /> : <MessageCircle />}
      </Button>
    </div>
  )
}
