/**
 * Copy of `src/contract.ts` in the portfolio-chat service (source of truth).
 * Change the service first, then copy it here.
 */

/** Base URL of the chat service; the widget is hidden when it is empty. */
export const CHAT_API_URL =
  process.env.NEXT_PUBLIC_CHAT_API_URL?.replace(/\/$/, "") ?? ""

/** Cloudflare Turnstile site key; without it the widget sends no token. */
export const TURNSTILE_SITE_KEY = process.env.NEXT_PUBLIC_TURNSTILE_SITE_KEY ?? ""

export type ChatRole = "user" | "assistant"

export type ChatTurn = {
  role: ChatRole
  content: string
}

export type ChatRequestBody = {
  messages: ChatTurn[]
}

/**
 * Request header carrying a single-use Cloudflare Turnstile token. Required
 * when the service has `TURNSTILE_SECRET_KEY`; a missing or invalid token
 * gets `403 { error: "challenge_failed" }`.
 */
export const TURNSTILE_HEADER = "X-Turnstile-Token"

/** One JSON object per line (NDJSON) in the `/api/chat` response body. */
export type ChatStreamEvent =
  | { type: "delta"; text: string }
  | { type: "done" }
  | { type: "error"; code: "unavailable" | "refused" }

export const CHAT_LIMITS = {
  /** Only the latest turns are sent to the model. */
  maxTurns: 12,
  maxCharsPerTurn: 1000,
} as const
