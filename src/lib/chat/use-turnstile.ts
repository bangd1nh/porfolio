"use client"

import { useCallback, useEffect, useRef } from "react"

type TurnstileApi = {
  render: (
    container: HTMLElement,
    options: Record<string, unknown>
  ) => string | null | undefined
  reset: (widgetId: string) => void
  remove: (widgetId: string) => void
}

declare global {
  interface Window {
    turnstile?: TurnstileApi
  }
}

const SCRIPT_SRC =
  "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit"
/** How long a message waits for a token before it is sent without one. */
const TOKEN_TIMEOUT_MS = 20_000

let scriptPromise: Promise<TurnstileApi> | null = null

function loadTurnstile(): Promise<TurnstileApi> {
  if (window.turnstile) return Promise.resolve(window.turnstile)
  scriptPromise ??= new Promise<TurnstileApi>((resolve, reject) => {
    const script = document.createElement("script")
    script.src = SCRIPT_SRC
    script.async = true
    script.onload = () =>
      window.turnstile
        ? resolve(window.turnstile)
        : reject(new Error("Turnstile did not initialise"))
    script.onerror = () => {
      scriptPromise = null
      script.remove()
      reject(new Error("Turnstile failed to load"))
    }
    document.head.appendChild(script)
  })
  return scriptPromise
}

type TokenWaiter = (token: string | null) => void

/**
 * Cloudflare Turnstile for the chat. The script loads only while `active`
 * (the panel is open) and the widget stays invisible unless Cloudflare needs
 * an interaction. Tokens are single-use, so `getToken` takes the current one
 * and immediately starts on the next.
 */
export function useTurnstile({
  siteKey,
  active,
  language,
}: {
  siteKey: string
  active: boolean
  language: string
}) {
  const containerRef = useRef<HTMLDivElement>(null)
  const widgetRef = useRef<string | null>(null)
  const tokenRef = useRef<string | null>(null)
  const waitersRef = useRef(new Set<TokenWaiter>())

  useEffect(() => {
    const container = containerRef.current
    if (!siteKey || !active || !container) return

    let cancelled = false
    const waiters = waitersRef.current
    const settle = (token: string | null) => {
      for (const waiter of waiters) waiter(token)
      waiters.clear()
    }

    loadTurnstile()
      .then((api) => {
        if (cancelled) return
        widgetRef.current =
          api.render(container, {
            sitekey: siteKey,
            action: "chat",
            appearance: "interaction-only",
            size: "flexible",
            language,
            "refresh-expired": "auto",
            callback: (token: string) => {
              if (waiters.size > 0) settle(token)
              else tokenRef.current = token
            },
            "expired-callback": () => {
              tokenRef.current = null
            },
            // Fail a waiting message now; Turnstile keeps retrying for the next.
            "error-callback": () => {
              settle(null)
            },
          }) ?? null
      })
      .catch(() => settle(null))

    return () => {
      cancelled = true
      if (widgetRef.current) window.turnstile?.remove(widgetRef.current)
      widgetRef.current = null
      tokenRef.current = null
      settle(null)
    }
  }, [siteKey, active, language])

  const getToken = useCallback(async (): Promise<string | null> => {
    if (!siteKey) return null

    let token = tokenRef.current
    tokenRef.current = null
    if (!token) {
      token = await new Promise<string | null>((resolve) => {
        const waiters = waitersRef.current
        const done: TokenWaiter = (value) => {
          window.clearTimeout(timer)
          waiters.delete(done)
          resolve(value)
        }
        const timer = window.setTimeout(() => done(null), TOKEN_TIMEOUT_MS)
        waiters.add(done)
      })
    }

    if (token && widgetRef.current) window.turnstile?.reset(widgetRef.current)
    return token
  }, [siteKey])

  return { containerRef, getToken }
}
