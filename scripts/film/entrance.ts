import { statsOf } from "@/src/sim/ringers"
import type { HeroName } from "@/src/sim/heroes"
import { type Ancestor, createLegacy, type Legacy } from "@/src/sim/legacy"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Input } from "@/src/sim/input"
import { FIRST_RINGER } from "@/src/sim/firstCastle"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./stage"

/* A run begins: with a ringer after so many others, who have done more or less. */

const KINDS: readonly HeroName[] = [
  "bellguard",
  "foxglove",
  "magpie",
  "grandmother",
  "miller",
  "warhorse",
  "angler",
  "doorward",
  "beekeeper",
]

const ancestor = (i: number): Ancestor => ({
  ...FIRST_RINGER,
  hero: KINDS[(i * 5) % KINDS.length],
  gold: 60,
  rooms: 4,
  hasWon: false,
  lords: 1,
})

type Family = Readonly<{
  gone: number
  hero?: HeroName
  more?: Partial<Legacy>
  press?: (at: number) => Partial<Input>
  steps?: number
}>

const comeIn =
  ({
    gone,
    hero = "bellguard",
    more,
    press = () => ({}),
    steps = 150,
  }: Family) =>
  (): Scene => {
    const ringer = { ...FIRST_RINGER, hero }
    const legacy = {
      ...createLegacy(3),
      family: Array.from({ length: gone }, (_, i) => ancestor(i)),
      ...more,
    }
    const run = startRun({
      random: seedRandom(4),
      ringer,
      stats: statsOf(ringer, {}),
      color: 0.1,
      gone,
      isNew: gone === 0,
      ...(gone > 0 && { left: { hasWon: false } }),
      beaten: legacy.beaten,
    })
    const game = gameWith({ name: "run", run, isPaused: false, bought: [] })
    return {
      game: { ...game, legacy },
      steps,
      isFirst: true,
      paints: 9000,
      step: (buttons, at) => stepRun(run, { ...buttons, ...press(at) }),
    }
  }

/** It looks around for a while, and goes on. */
const walk = (at: number) => ({ right: at > 120 })
const LASTS = 300

const afterNine = {
  gone: 9,
  hero: "foxglove",
  more: { gold: 240 },
} as const

export const entranceFilms: Readonly<Record<string, () => Scene>> = {
  "entrance first": comeIn({ gone: 0, press: walk, steps: LASTS }),
  "entrance tenth": comeIn({ ...afterNine, press: walk, steps: LASTS }),
  "entrance lords": comeIn({
    gone: 21,
    hero: "warhorse",
    more: { gold: 3000, beaten: { bellChamber: 3, organLoft: 1 } },
    press: walk,
    steps: LASTS,
  }),
  // The castle is known, and the whole of it is looked at.
  "entrance map": () => {
    const scene = comeIn({ ...afterNine, steps: 40 })()
    const { screen } = scene.game
    if (screen.name !== "run") return scene
    screen.isMapOpen = true
    screen.run.hasMap = true
    for (const room of screen.run.rooms.slice(0, 5)) room.isVisited = true
    return scene
  },
}
