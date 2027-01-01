import type { FoeName } from "@/src/sim/foes"
import type { HeroName } from "@/src/sim/heroes"
import { MOST_TOLLS, TOLL_STEPS } from "@/src/sim/heroes/knacks/bellguard"
import type { Input } from "@/src/sim/input"
import type { Run } from "@/src/sim/state"
import { lordFilms } from "./lords"
import { openFilms } from "./open"
import { alone, inRoom, put, type Press, type Scene } from "./stage"

/*
 * Twenty typical moments of a fight, with all nine heroes, to see where its energy goes:
 * `npm run film oomph-`, and with `--oomph=2` as `src/session/oomph.ts` has them.
 */

type Moment = Readonly<{
  hero?: HeroName
  /** Who is there, how many cells away, with how much health, and how high up. */
  foes?: readonly (readonly [
    away: number,
    health?: number,
    kind?: FoeName,
    up?: number,
  ])[]
  press: Press
  steps?: number
  /** Nobody else is in the room, so that it is won with the last of these. */
  isLast?: boolean
  /** The bell is full of light, which a toll spends. */
  hasLight?: boolean
}>

const moment = ({
  hero = "bellguard",
  foes = [[1.7]],
  press,
  steps = 70,
  isLast = false,
  hasLight = false,
}: Moment): Scene =>
  inRoom({
    hero,
    stage(run: Run) {
      alone(run)
      run.hunter = null
      run.hero.safeSteps = 0
      const { knack } = run.hero
      if (hasLight && knack?.of === "bellguard")
        Object.assign(knack, { tolls: MOST_TOLLS, tollSteps: TOLL_STEPS })
      for (const [away, health = 90, kind = "sloshpot", up = 0] of foes)
        put(run, kind, { away, health, up }).stunSteps = 400
      if (!isLast) put(run, "candleback", { away: 15, health: 90 })
    },
    press,
    steps,
  })

const taps =
  (from: number, every: number, until = Infinity): Press =>
  (at) => ({
    attack: at >= from && at < until && (at - from) % every < 3,
  })
const holds =
  (key: keyof Input, from: number, long: number): Press =>
  (at) => ({ [key]: at >= from && at < from + long })
/** Two things at once, or one after the other. */
const both =
  (...all: readonly Press[]): Press =>
  (at, run) =>
    Object.assign({}, ...all.map((one) => pressed(one(at, run))))
const pressed = (keys: Partial<Input>) =>
  Object.fromEntries(Object.entries(keys).filter(([, isHeld]) => isHeld))

const moments: Readonly<Record<string, Moment>> = {
  first: { press: taps(8, 99), steps: 50 },
  third: { press: taps(8, 12, 60), steps: 100 },
  air: {
    foes: [[1.9, 90, "moonbob", 3]],
    press: both(holds("jump", 6, 16), taps(20, 99)),
  },
  plunge: {
    foes: [[0.2, 90, "puddlewick"]],
    press: both(
      holds("jump", 4, 20),
      holds("down", 26, 30),
      holds("attack", 30, 3),
    ),
    steps: 85,
  },
  three: {
    foes: [[1.5], [2.3], [3.1]],
    hero: "miller",
    press: holds("attack", 6, 16),
  },
  bell: {
    foes: [[2], [3.4], [-2]],
    hasLight: true,
    press: both(holds("spell", 8, 16), holds("attack", 20, 3)),
    steps: 80,
  },
  quake: {
    hero: "miller",
    foes: [[1.6], [3], [-2]],
    press: holds("attack", 6, 70),
    steps: 130,
  },
  yarn: {
    hero: "grandmother",
    foes: [[3], [5]],
    press: both(taps(8, 24, 60), holds("spell", 70, 3)),
    steps: 130,
  },
  pecks: { hero: "magpie", foes: [[1]], press: taps(8, 10, 90), steps: 110 },
  light: {
    hero: "foxglove",
    foes: [[4], [6]],
    press: holds("attack", 6, 60),
    steps: 120,
  },
  key: { hero: "doorward", press: taps(8, 30, 70), steps: 100 },
  lance: {
    hero: "warhorse",
    foes: [[9], [10]],
    press: (at) => ({ spell: at === 4, right: at > 3 && at < 60 }),
    steps: 110,
  },
  oar: { hero: "angler", press: taps(8, 26, 80), steps: 110 },
  bees: { hero: "beekeeper", foes: [[2]], press: taps(8, 24, 80), steps: 120 },
  heavy: {
    foes: [[2, 400, "buttress"]],
    press: taps(8, 12, 60),
    steps: 90,
  },
  fells: { foes: [[1.7, 1]], press: taps(8, 99), steps: 80 },
  last: { foes: [[1.7, 1]], press: taps(8, 99), steps: 170, isLast: true },
  row: {
    hero: "miller",
    foes: [
      [1.5, 1],
      [2.3, 1],
      [3.1, 1],
    ],
    press: holds("attack", 6, 16),
    steps: 150,
    isLast: true,
  },
}

export const oomphFilms: Readonly<Record<string, () => Scene>> = {
  ...Object.fromEntries(
    Object.entries(moments).map(([name, one]) => [
      `oomph-${name}`,
      () => moment(one),
    ]),
  ),
  "oomph-open": openFilms["open-tollcrab"],
  "oomph-lord": lordFilms["boss-ends-tollcrab"],
}
