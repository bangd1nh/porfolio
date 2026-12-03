/**
 * Copy of `src/contract.ts` in the portfolio-chat service (source of truth).
 * Change the service first, then copy it here.
 */

/** Base URL of the chat service; the widget is hidden when it is empty. */
export const CHAT_API_URL =
  process.env.NEXT_PUBLIC_CHAT_API_URL?.replace(/\/$/, "") ?? ""

export type ChatRole = "user" | "assistant"

export type ChatTurn = {
  role: ChatRole
  content: string
}

export type ChatRequestBody = {
  messages: ChatTurn[]
}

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
