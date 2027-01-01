import { FORM, type Replay, type ReplayFile } from "./replay"

/** Where the computer on which the game is made takes its runs: see `scripts/replay/`. */
const ADDRESS = "/__replays"

/**
 * Writes a run into the folder `replays/`, and only while the game is being made: the
 * built game has nothing of this in it, and never sends anything.
 */
export const sendToFolder = (replay: Replay) => {
  if (!import.meta.env.DEV) return
  const file: ReplayFile = { form: FORM, runs: [replay] }
  // It may be the last that this page does. What is too large for that was there before.
  const body = JSON.stringify(file)
  fetch(ADDRESS, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body,
    keepalive: body.length < 60_000,
  }).catch(() => {})
}

/** Has the browser save these as one file, which whoever played can then give away. */
export const download = (runs: readonly Replay[], day: string) => {
  const file: ReplayFile = { form: FORM, runs }
  const url = URL.createObjectURL(
    new Blob([JSON.stringify(file)], { type: "application/json" }),
  )
  const link = document.createElement("a")
  link.href = url
  link.download = `runs-${day}.json`
  link.click()
  // It is read only after the click.
  setTimeout(() => URL.revokeObjectURL(url), 60_000)
}
