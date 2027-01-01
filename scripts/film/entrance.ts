import { statsOf } from "@/src/sim/heirs"
import type { HeroName } from "@/src/sim/heroes"
import { type Ancestor, createLegacy, type Legacy } from "@/src/sim/legacy"
import { seedRandom } from "@/src/sim/random"
import { startRun, stepRun } from "@/src/sim/run"
import type { Input } from "@/src/sim/input"
import { FIRST_HEIR } from "@/src/sim/firstCastle"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

/* A run begins: with an heir after so many others, who have done more or less. */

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
  ...FIRST_HEIR,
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
    const heir = { ...FIRST_HEIR, hero }
    const legacy = {
      ...createLegacy(3),
      family: Array.from({ length: gone }, (_, i) => ancestor(i)),
      ...more,
    }
    const run = startRun({
      random: seedRandom(4),
      heir,
      stats: statsOf(heir, {}),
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

const walk = (at: number) => ({ right: at > 44 })

export const entranceFilms: Readonly<Record<string, () => Scene>> = {
  "entrance first": comeIn({ gone: 0 }),
  "entrance tenth": comeIn({ gone: 9, hero: "foxglove", more: { gold: 240 } }),
  "entrance lords": comeIn({
    gone: 21,
    hero: "warhorse",
    more: { gold: 3000, beaten: { bellChamber: 3, organLoft: 1 } },
  }),
  "entrance walk": comeIn({
    gone: 9,
    hero: "magpie",
    more: { gold: 240, beaten: { bellChamber: 1 } },
    press: walk,
    steps: 260,
  }),
}
