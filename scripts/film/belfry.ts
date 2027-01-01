import { taleOf } from "@/src/session/belfry"
import type { Screen } from "@/src/session/game"
import { candleNames } from "@/src/sim/candles"
import type { Feller } from "@/src/sim/feller"
import { type Ringer, drawRingers } from "@/src/sim/ringers"
import { createLegacy } from "@/src/sim/legacy"
import { LAST_PART } from "@/src/sim/parts"
import { runInRoom } from "../sheets/runs"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./stage"

/** Who or what has felled them, one after the other. */
const FELLERS: readonly (readonly [Feller, number])[] = [
  [{ type: "foe", kind: "candleback", isChampion: false }, 0],
  [{ type: "trap", kind: "toaster" }, 0],
  [{ type: "foe", kind: "tollcrab", isChampion: false }, 0],
  [{ type: "spikes" }, 0],
  [{ type: "foe", kind: "overdue", isChampion: false }, 1],
  [{ type: "foe", kind: "treble", isChampion: false }, 1],
  [{ type: "piece", kind: "cheese" }, 0],
  [{ type: "foe", kind: "hatboa", isChampion: false }, 2],
  [{ type: "foe", kind: "eiderdowager", isChampion: false }, 2],
  [{ type: "foe", kind: "moonbob", isChampion: true }, 3],
  [{ type: "foe", kind: "stenotaph", isChampion: false }, 4],
]

/** Its two pages are the last that are painted. */
const PAINT_MS = 32_000

type Fellows = Readonly<{
  count: number
  wins?: readonly number[]
  lit?: number
}>

/** The end for a family of so many, the last of whom has just won. */
const endOf = ({ count, wins = [], lit = 0 }: Fellows): Scene => {
  const legacy = createLegacy(11)
  for (let i = 0; i < count; i += 1) {
    const ringer: Ringer = drawRingers(legacy)[i % 3]
    const hasWon = i === count - 1 || wins.includes(i)
    const cameHome = !hasWon && i % 8 === 6
    const [felledBy, part] = FELLERS[(i * 4 + 2) % FELLERS.length]
    legacy.family.push({
      ...ringer,
      gold: 0,
      lost: 100,
      rooms: 4 + part * 6,
      hasWon,
      cameHome,
      part: hasWon ? LAST_PART : part,
      lords: hasWon ? LAST_PART + 1 : part,
      felledBy: hasWon || cameHome ? null : felledBy,
    })
  }
  const winner = legacy.family[count - 1]
  const run = runInRoom("recordHall", winner.hero, 3, LAST_PART)
  run.candles.lit = candleNames.slice(0, lit)
  const tale = taleOf(legacy.family)
  const screen: Extract<Screen, { name: "belfry" }> = {
    name: "belfry",
    run,
    tale,
    steps: 0,
    since: 0,
    part: null,
  }
  return {
    game: gameWith(screen, legacy),
    step() {
      screen.steps += 1
    },
    steps: tale.ends + 60,
    paints: PAINT_MS,
  }
}

export const belfryFilms = {
  "belfry-four": () => endOf({ count: 4 }),
  "belfry-sixty": () => endOf({ count: 60 }),
  "belfry-again": () => endOf({ count: 22, wins: [14], lit: 1 }),
  "belfry-only-one": () => endOf({ count: 1 }),
}
