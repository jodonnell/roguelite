import type { Heir } from "@/src/sim/heirs"
import type { Run } from "@/src/sim/state"
import type { Comfort } from "./comfort"
import type { Game } from "./game"

/*
 * Counts how the game is played, for whoever makes it: which heroes are taken, how far
 * they get and what fells them. Only names like "run/foxglove" are sent, and nothing
 * about the player. It is off with the row "counts" of the options.
 */

/** So many runs in one visit are worth a word of their own. */
const RUNS = [2, 3, 5, 10, 20]

const partOf = ({ part }: Run) => `part-${part + 1}`

const isSame = (one: Heir, other: Heir) =>
  one.name === other.name && one.hero === other.hero

type Options = Readonly<{
  comfort: Pick<Comfort, "isCounted">
  send: (name: string) => void
}>

export const createCounting = ({ comfort, send }: Options) => {
  let run: Run | null = null
  let runs = 0
  let hasEnded = false

  const begin = (now: Run): string[] => {
    const isDeeper =
      run !== null && isSame(now.heir, run.heir) && now.part > run.part
    run = now
    hasEnded = false
    if (isDeeper) return [`reached/${partOf(now)}`]
    runs += 1
    return [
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
    step({ screen }: Pick<Game, "screen">) {
      if (screen.name !== "run") return
      const now = screen.run
      const names = [
        ...(now === run ? [] : begin(now)),
        ...(now.ending && !hasEnded ? end(now) : []),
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
