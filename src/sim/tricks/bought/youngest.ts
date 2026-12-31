import type { Direction } from "@/src/sim/body"
import {
  floorUnder,
  foesNear,
  helpOf,
  heroMiddle,
  hit,
} from "@/src/sim/finds/harm"
import type { Run } from "@/src/sim/state"
import { show } from "@/src/sim/tricks/around"
import { at, memoryOf, type Trick } from "./trick"

/*
 * A chick of the hen's, which comes along and pecks. It eats what is left of whoever
 * falls, and so it is larger at the end of a run than the hero.
 */

/** So many have to fall until it is of the next size. */
const GROWS_AT = [0, 8, 24, 55]
/** How large it is in each, how hard it pecks, and how long it rests after that. */
const SIZES = [1.25, 1.7, 2.2, 2.8]
const DAMAGE = [0.9, 1.5, 2.4, 3.6]
const RESTS = [80, 75, 70, 65]
/** The largest one lands on more than one. */
const LANDS_ON = [0, 0, 70, 150]
/** How high the smallest is. */
export const CHICK_HIGH = 46

const SEES = 460
export const CROUCHES_STEPS = 24
const LEAP_SPEED = 21
const LEAPS_STEPS = 45
const BEHIND = 46
/** It walks on a floor that is no farther under the feet of the hero. */
const FLOOR_WITHIN = 40
const LOST_FROM = 900

export const youngestOf = memoryOf("youngest", () => ({
  eaten: 0,
  x: 0,
  y: 0,
  wasX: 0,
  wasY: 0,
  way: 1 as Direction,
  room: -1,
  state: "follows" as "follows" | "crouches" | "leaps",
  steps: 0,
  /** Until it can peck again. */
  rests: 60,
  isInAir: false,
  prey: null as number | null,
}))

/** How often it has grown. */
export const stageOf = ({ eaten }: Readonly<{ eaten: number }>): number =>
  GROWS_AT.findLastIndex((count) => eaten >= count)

/** How many times as large as at first it is. */
export const sizeOfChick = (run: Pick<Run, "tricks">): number =>
  SIZES[stageOf(youngestOf(run))]

type Chick = ReturnType<typeof youngestOf>

const turnTo = (chick: Chick, state: Chick["state"]) => {
  chick.state = state
  chick.steps = 0
}

/** Trots after the hero, or flutters where there is no floor for it. */
const follow = (run: Run, chick: Chick) => {
  const { hero, rooms, at: here } = run
  const wide = BEHIND + 30 * SIZES[stageOf(chick)]
  const x = hero.x - hero.facing * wide
  const floor = floorUnder(rooms[here].grid, x, hero.y - 30)
  const isFloor = floor !== null && floor - hero.y < FLOOR_WITHIN
  chick.isInAir = !isFloor || !hero.isGrounded
  const y = isFloor && hero.isGrounded ? floor : hero.y - 34
  const far = x - chick.x
  chick.x += far * 0.11
  chick.y += (y - chick.y) * 0.2
  if (Math.abs(far) > 14) chick.way = far < 0 ? -1 : 1
  else chick.way = hero.facing
}

const land = (run: Run, chick: Chick, middle: { x: number; y: number }) => {
  const stage = stageOf(chick)
  const { freeze } = run
  const from = chick.x - chick.way * 1000
  const struck = foesNear(run, middle, LANDS_ON[stage])
  for (const foe of struck) hit(run, foe, helpOf(run) * DAMAGE[stage], from)
  // It isn't the hero's blow, which alone may hold all still.
  run.freeze = freeze
  show(run, "youngest", "pecks", middle, SIZES[stage])
}

const leap = (run: Run, chick: Chick) => {
  const prey = run.rooms[run.at].foes.find(({ id }) => id === chick.prey)
  const isOver = !prey || chick.steps > LEAPS_STEPS
  if (isOver) {
    turnTo(chick, "follows")
    return
  }
  const high = (CHICK_HIGH * SIZES[stageOf(chick)]) / 2
  const x = prey.x - chick.x
  const y = prey.y - prey.height / 2 + high - chick.y
  const far = Math.hypot(x, y)
  chick.isInAir = true
  chick.way = x < 0 ? -1 : 1
  const part = Math.min(1, LEAP_SPEED / (far || 1))
  chick.x += x * part
  chick.y += y * part
  if (far > prey.width / 2 + LEAP_SPEED) return
  const stage = stageOf(chick)
  chick.rests = RESTS[stage]
  turnTo(chick, "follows")
  land(run, chick, { x: prey.x, y: prey.y - prey.height / 2 })
}

const lookOut = (run: Run, chick: Chick) => {
  chick.rests = Math.max(0, chick.rests - 1)
  if (chick.rests > 0) return
  // Sleepers are let sleep, and who begins a fight is the hero.
  const prey = foesNear(run, heroMiddle(run), SEES).find(
    ({ isAsleep, safeSteps }) => !isAsleep && safeSteps === 0,
  )
  if (!prey) return
  chick.prey = prey.id
  chick.way = prey.x < chick.x ? -1 : 1
  turnTo(chick, "crouches")
  show(run, "youngest", "crouches", chick, SIZES[stageOf(chick)])
}

export const youngest: Trick = {
  step(run) {
    const chick = youngestOf(run)
    const { hero } = run
    const isLost = Math.hypot(chick.x - hero.x, chick.y - hero.y) > LOST_FROM
    if (chick.room !== run.at || isLost) {
      const { x, y } = hero
      Object.assign(chick, { x, y, room: run.at, prey: null })
      turnTo(chick, "follows")
    }
    chick.wasX = chick.x
    chick.wasY = chick.y
    chick.steps += 1
    if (chick.state === "leaps") leap(run, chick)
    else if (chick.state === "crouches") {
      if (chick.steps >= CROUCHES_STEPS) turnTo(chick, "leaps")
    } else {
      follow(run, chick)
      lookOut(run, chick)
    }
  },
  felled(run) {
    const chick = youngestOf(run)
    const before = stageOf(chick)
    chick.eaten += 1
    const stage = stageOf(chick)
    if (stage === before) return
    const high = CHICK_HIGH * at(stage + 1, SIZES)
    const middle = { x: chick.x, y: chick.y - high / 2 }
    show(run, "youngest", "grows", middle, SIZES[stage])
  },
}
