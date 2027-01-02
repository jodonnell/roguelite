import {
  type Body,
  type Box,
  boxOf,
  createBody,
  type Direction,
  holdStill,
  middleOf,
  moveBody,
} from "@/src/sim/body"
import { stageNow } from "@/src/sim/heroes/styles/miller"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { cutShots } from "@/src/sim/stepShots"
import { tellCraft, type Way } from "./way"

/*
 * A blow that was held back lets the rolling pin go, along the floor and over all who
 * stand there, until a wall breaks it. The longer it was held, the larger the one that
 * goes. The axle stays in his hands, and hits as well. A blow upwards tosses it up first,
 * and it rolls on from where it comes down.
 */

type Pin = Body & {
  way: Direction
  /** It was tossed up, and hasn't come down yet. */
  isTossed: boolean
  age: number
  isFull: boolean
  struck: number[]
}
export type RollingPinCraft = { of: "rollingPin"; pin: Pin | null }

const SIZE = { full: 78, half: 50 }
const SPEED = { full: 17, half: 14 }
/** For so long it rolls, if no wall is in its way. */
const LASTS = { full: 75, half: 26 }
/** What it takes, as a part of a blow, and how hard it takes them along. */
const DAMAGE = { full: 1.1, half: 0.5 }
const PUSH = { full: 1.5, half: 0.9 }
const GRAVITY = 1.4
/** How fast it goes up, and how slowly ahead until it is down. */
const TOSS = { up: 27, ahead: 2 }

/** Where it rolls just now. */
export const pinBox = ({ craft }: Run["hero"]): Box | null =>
  craft?.of === "rollingPin" && craft.pin ? boxOf(craft.pin) : null

const sizeOf = ({ isFull }: Pin) => (isFull ? "full" : "half")

const roll = (run: Run, pin: Pin): boolean => {
  const size = sizeOf(pin)
  if (pin.isGrounded) pin.isTossed = false
  // It rolls as far as any other once it is down.
  if (!pin.isTossed) pin.age += 1
  pin.vx = pin.way * (pin.isTossed ? TOSS.ahead : SPEED[size])
  pin.vy += GRAVITY
  const { hitWall } = moveBody(pin, run.rooms[run.at].grid)
  const box = boxOf(pin)
  cutShots(run, box)
  const damage = run.stats.damage * DAMAGE[size]
  const hasHit = hitIn(run, box, () => damage, {
    kind: "throw",
    struck: pin.struck,
    wayTo: () => pin.way,
    pushTo: () => run.stats.push * PUSH[size],
  })
  const force = pin.isFull ? 1 : 0.5
  if (hasHit) tellCraft(run, "rollingPin", "flat", middleOf(pin), { force })
  if (!hitWall && pin.age < LASTS[size]) return true
  tellCraft(run, "rollingPin", "breaks", middleOf(pin), { force })
  return false
}

export const rollingPin: Way<RollingPinCraft> = {
  create: () => ({ of: "rollingPin", pin: null }),
  cuts(state, run) {
    const stage = stageNow(run)
    if (stage !== "heave" && stage !== "quake") return
    const isFull = stage === "quake"
    const size = isFull ? SIZE.full : SIZE.half
    const { x, y, height, facing, isHigh } = run.hero
    // It comes out from between his feet, so that no wall is in it.
    const pin: Pin = {
      ...createBody(x, isHigh ? y - height + size : y, size, size),
      vy: isHigh ? -TOSS.up : 0,
      isTossed: isHigh,
      way: facing,
      age: 0,
      isFull,
      struck: [],
    }
    state.pin = pin
    const force = isFull ? 1 : 0.5
    tellCraft(run, "rollingPin", "rolls", middleOf(pin), { force })
  },
  step(state, run) {
    const { pin } = state
    if (!pin) return
    holdStill(pin)
    if (!roll(run, pin)) state.pin = null
  },
  enteredRoom(state) {
    state.pin = null
  },
}
