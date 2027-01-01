import type { Heir } from "@/src/sim/heirs"
import { STEPS_PER_SECOND } from "@/src/sim/pace"
import type { Run } from "@/src/sim/state"
import type { Buttons } from "./buttons"
import type { Comfort } from "./comfort"
import type { Game } from "./game"
import type { SaveStorage } from "./save"

/*
 * Counts how the game is played, for whoever makes it: for how long, which heroes are
 * taken, how far they get and what fells them. Only names like "run/foxglove" are sent, and nothing
 * about the player. It is off with the row "counts" of the options.
 */

/** So many runs in one visit are worth a word of their own. */
const RUNS = [2, 3, 5, 10, 20]

const MINUTE = 60
const HOUR = 60 * MINUTE
/** After so many seconds of play it is counted that somebody got so far. */
const PLAYED: Readonly<Record<number, string>> = {
  20: "20-seconds",
  [MINUTE]: "1-minute",
  ...Object.fromEntries(
    [3, 5, 10, 20, 30].map((count) => [count * MINUTE, `${count}-minutes`]),
  ),
  [HOUR]: "1-hour",
}
/** From then on, every two hours have a mark of their own, without an end. */
const markAt = (seconds: number): string | undefined =>
  seconds > 0 && seconds % (2 * HOUR) === 0
    ? `${seconds / HOUR}-hours`
    : PLAYED[seconds]

/** Whoever hasn't touched a button for so long may have gone, and left it open. */
const AWAY_STEPS = 5 * STEPS_PER_SECOND

const DAYS = "daysPlayed"
/** On how many days it was played in this browser, with today. */
const countDays = (storage: SaveStorage, today: string): number => {
  try {
    const [days = "0", last] = (storage.getItem(DAYS) ?? "").split(" ")
    if (last === today) return 0
    const count = (Number(days) || 0) + 1
    storage.setItem(DAYS, `${count} ${today}`)
    return count
  } catch {
    return 0
  }
}

const partOf = ({ part }: Run) => `part-${part + 1}`

const isSame = (one: Heir, other: Heir) =>
  one.name === other.name && one.hero === other.hero

type Options = Readonly<{
  comfort: Pick<Comfort, "isCounted">
  storage: SaveStorage
  today: () => string
  send: (name: string) => void
}>

export const createCounting = ({ comfort, storage, today, send }: Options) => {
  let run: Run | null = null
  let runs = 0
  let hasEnded = false
  let played = 0
  /** Nobody is there before the first button. */
  let idle = AWAY_STEPS

  /** Once for each time that is reached: who closes the page tells nothing any more. */
  const playOn = (buttons: Buttons): string[] => {
    idle = Object.values(buttons).some(Boolean) ? 0 : idle + 1
    if (idle >= AWAY_STEPS) return []
    played += 1
    const mark = markAt(played / STEPS_PER_SECOND)
    return mark ? [`played/${mark}`] : []
  }

  const begin = (now: Run): string[] => {
    const isDeeper =
      run !== null && isSame(now.heir, run.heir) && now.part > run.part
    run = now
    hasEnded = false
    if (isDeeper) return [`reached/${partOf(now)}`]
    runs += 1
    const days = runs === 1 ? countDays(storage, today()) : 0
    return [
      ...(days > 1 ? [`back-on/day-${Math.min(days, 10)}`] : []),
      // One that was kept from an earlier visit is on its way already.
      `${now.step > 1 ? "goes-on" : "run"}/${now.heir.hero}`,
      ...(RUNS.includes(runs) ? [`visit/${runs}-runs`] : []),
    ]
  }
  const end = (now: Run): string[] => {
    hasEnded = true
    const { ending, felledBy: by } = now
    const feller = by && ("kind" in by ? by.kind : by.type)
    return [
      `end/${ending}/${partOf(now)}`,
      ...(ending === "fallen" && feller ? [`fell-to/${feller}`] : []),
    ]
  }

  return {
    step({ screen }: Pick<Game, "screen">, buttons: Buttons) {
      if (screen.name !== "run" || screen.debug) return
      const now = screen.run
      const names = [
        ...(now === run ? [] : begin(now)),
        ...(now.ending && !hasEnded ? end(now) : []),
        ...(screen.isPaused ? [] : playOn(buttons)),
      ]
      if (comfort.isCounted) names.forEach(send)
    },
  }
}

declare global {
  interface Window {
    goatcounter?: {
      count?: (
        what?: Readonly<{ path: string; title?: string; event?: boolean }>,
      ) => void
    }
  }
}

const COUNTER = "https://bellfrey.goatcounter.com/count"
const SCRIPT = "https://gc.zgo.at/count.js"

/** Only where others play it: not as it is built or tested, nor with ideas on trial. */
export const isToBeCounted = ({ hostname, search }: Location): boolean =>
  hostname.endsWith(".github.io") && !new URLSearchParams(search).has("debug")

/**
 * Counts with GoatCounter, which needs no cookies. Its script counts the visit by itself
 * once it is there, and what was sent before waits for it. Nothing depends on it, as
 * many browsers refuse it.
 */
export const openCounter = (): ((name: string) => void) => {
  const waiting: string[] = []
  const send = (path: string) =>
    window.goatcounter?.count?.({ path, title: path, event: true })
  const script = document.createElement("script")
  script.async = true
  script.dataset.goatcounter = COUNTER
  script.src = SCRIPT
  script.addEventListener("load", () => waiting.splice(0).forEach(send))
  document.head.append(script)
  return (name) => {
    if (window.goatcounter?.count) send(name)
    else if (waiting.length < 50) waiting.push(name)
  }
}
