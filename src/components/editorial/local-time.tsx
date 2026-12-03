"use client"

import { useSyncExternalStore } from "react"

const formatter = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Ho_Chi_Minh",
  hour: "2-digit",
  minute: "2-digit",
})

function subscribe(onChange: () => void) {
  const id = window.setInterval(onChange, 15_000)
  return () => window.clearInterval(id)
}

/** Current time in Da Nang; the server renders the zone only. */
export function LocalTime() {
  const time = useSyncExternalStore(
    subscribe,
    () => formatter.format(new Date()),
    () => null
  )

  return (
    <span className="tabular-nums">
      {time ? `${time} · ` : null}GMT+7
    </span>
  )
}
