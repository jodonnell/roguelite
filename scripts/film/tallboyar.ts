import { setMood } from "@/src/sim/foes/foe"
import { WAKE_STEPS } from "@/src/sim/foes/tallboyar"
import { ATTACKS, type AttackName } from "@/src/sim/foes/tallboyarAttacks"
import {
  ASLEEP,
  DRAWERS,
  FLOORS,
  LIP,
  LOCKS,
  type Storey,
} from "@/src/sim/foes/tallboyarBody"
import { CELL } from "@/src/sim/grid"
import { type HeroName, heroes } from "@/src/sim/heroes"
import { hurtFoe } from "@/src/sim/hurt"
import { type Input, NO_INPUT } from "@/src/sim/input"
import { stepRun } from "@/src/sim/run"
import type { Run } from "@/src/sim/state"
import { atBoss } from "../../test/sim/play"
import { gameWith } from "../sheets/hands"
import type { Scene } from "./scenes"

const AFTER = 76

type Moment = Readonly<{
  hero: HeroName
  attack: AttackName
  storey: Storey
  /** The drawer that the hero stands on, or the floor. */
  on: number | null
  /** What the hero does, so many steps before he strikes, or after that. */
  keys: (left: number, run: Run) => Partial<Input>
}>

/** He does this to somebody who stands there, and they know what to do about it. */
const moment =
  ({ hero, attack, storey, on, keys }: Moment) =>
  (): Scene => {
    const heir = { name: "Wren", hero, quirk: "storyteller" } as const
    const run = atBoss("topDrawer", { heir, stats: heroes[hero].stats })
    const [lord] = run.rooms[run.at].foes
    for (let i = 0; i < WAKE_STEPS + 2; i += 1) stepRun(run, NO_INPUT)
    const left = LOCKS.map((one) => (one.storey < storey ? 0 : 1 / 6))
    lord.tall = { ...(lord.tall ?? ASLEEP), storey, left }
    lord.health *= (3 - storey) / 3
    lord.felt = undefined
    lord.cracks = storey
    lord.attack = "none"
    setMood(lord, "idle")
    const place = on === null ? null : DRAWERS[on]
    Object.assign(run.hero, {
      x: place ? (place.left + place.right) / 2 : 10 * CELL,
      y: place?.y ?? FLOORS[storey],
      isGrounded: true,
    })
    const settled = lord.tall
    lord.tall = {
      ...settled,
      out: DRAWERS.map((one) =>
        one.storey < storey || (one.storey === storey && !one.isLater) ? 1 : 0,
      ),
    }
    for (let i = 0; i < 4; i += 1) stepRun(run, NO_INPUT)
    lord.attack = attack
    lord.tall = {
      ...lord.tall,
      ...ATTACKS[attack].choose?.(lord.tall, run),
    }
    setMood(lord, "windup")
    const { windupSteps } = ATTACKS[attack]
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: windupSteps + AFTER,
      step(_, at) {
        stepRun(run, { ...NO_INPUT, ...keys(windupSteps - at, run) })
      },
    }
  }

/** Jumps up as he comes, and strikes at whatever is there afterwards. */
const jumps =
  (from: number) =>
  (left: number): Partial<Input> => ({
    jump: left < from && left > from - 20,
    attack: left < -50 && left % 14 > -3,
  })

/** The Tallboyar is his own way up, and his own undoing. */
export const tallboyarFilms: Readonly<Record<string, () => Scene>> = {
  "tallboyar-knot": moment({
    hero: "bellguard",
    attack: "grabs",
    storey: 0,
    on: null,
    keys(left, { hero, rooms, at }) {
      const { sleeve } = rooms[at].foes[0].tall ?? ASLEEP
      const isNear = !!sleeve && Math.abs(sleeve.x - hero.x) < 250
      return { attack: left < 1 && left > -30 && isNear }
    },
  }),
  "tallboyar-claps": moment({
    hero: "foxglove",
    attack: "claps",
    storey: 1,
    on: 8,
    keys: jumps(4),
  }),
  "tallboyar-slaps": moment({
    hero: "miller",
    attack: "slaps",
    storey: 2,
    on: LIP,
    keys: (left) => ({
      left: left < 14 && left > -30,
      dash: left < 6 && left > 2,
    }),
  }),
  "tallboyar-leans": moment({
    hero: "magpie",
    attack: "leans",
    storey: 1,
    on: 9,
    keys: jumps(5),
  }),
  "tallboyar-shuts": moment({
    hero: "bellguard",
    attack: "shuts",
    storey: 0,
    on: 1,
    keys: jumps(5),
  }),
  "tallboyar-grabs": moment({
    hero: "grandmother",
    attack: "grabs",
    storey: 0,
    on: 1,
    keys: jumps(2),
  }),
  "tallboyar-bites": moment({
    hero: "foxglove",
    attack: "shuts",
    storey: 2,
    on: LIP,
    keys: jumps(5),
  }),
  "tallboyar-ends": () => {
    const { game, steps, step } = moment({
      hero: "bellguard",
      attack: "slaps",
      storey: 2,
      on: LIP,
      keys: () => ({}),
    })()
    return {
      game,
      steps: steps + 200,
      step(all, at) {
        step(all, at)
        const run = game.screen.name === "run" ? game.screen.run : null
        if (at === 5 && run) {
          // His nose has had enough, and so has all of him.
          const [lord] = run.rooms[run.at].foes
          lord.safeSteps = 0
          hurtFoe(run, lord, 999, 1)
        }
      },
    }
  },
  "tallboyar-wakes": () => {
    const run = atBoss("topDrawer")
    return {
      game: gameWith({ name: "run", run, isPaused: false, bought: [] }),
      steps: WAKE_STEPS + AFTER,
      step: () => stepRun(run, NO_INPUT),
    }
  },
}
