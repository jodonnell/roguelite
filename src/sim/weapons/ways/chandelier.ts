import type { Box } from "@/src/sim/body"
import { type Grid, isStoneAt } from "@/src/sim/grid"
import type { Hero } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import { cutShots } from "@/src/sim/stepShots"
import { tellCraft, type Way } from "./way"

/*
 * The runaway chandelier goes round the hero on its chain, before it and behind it, and
 * hits whatever it meets. Each push makes it faster, more so if it comes by behind the
 * hero just then. It goes on by itself, and only a few pushes turn it round.
 */

export type ChandelierCraft = {
  of: "chandelier"
  /** Where it is: 0 is to the right, and a quarter on it is before the hero. */
  angle: number
  wasAngle: number
  /** How far it goes in each step. To the right in front is above 0. */
  spin: number
  /** How much of its chain hangs loose, as a wall is in the way. */
  slack: number
  isAtWall: boolean
  /** The attack is only held on, and not pressed anew. */
  isHeld: boolean
  /** What it has just hit, by number, and in which step it can again. */
  struck: { id: number; until: number }[]
}

const FASTEST = 0.21
const PUSH = 0.042
const WELL = 1.6
const HELD = 0.55
/** What is left of its speed after each step, and after a hit, a
 *  hurt and each step along a wall. */
const GOES_ON = 0.9935
const AFTER = { hit: 0.9, hurt: 0.4, wall: 0.985 }
const STILL = 0.012
/** Slower than this it hurts nobody. */
const HURTS_FROM = 0.03
const AGAIN_STEPS = 13
/** Half its size, how high it hangs over the feet, and how deep its way round is. */
const HALF = { x: 40, y: 46 }
const HANGS = 62
const DEEP = 22
/** It hangs nearer to the hero the slower it is. */
const NEAREST = 0.4
/** From this part of its speed on it carries the hero, who falls no faster than this. */
const CARRIES = 0.8
const CARRIED = 8
/** A wall is looked for this often along the chain. */
const STEP = 10
const FULL = Math.PI * 2

export const partOf = ({ spin }: Pick<ChandelierCraft, "spin">) =>
  Math.min(1, Math.abs(spin) / FASTEST)

/** Whether it is held tight just now: to go down with, or as a millstone. */
export const isInHand = ({ move, knack }: Hero) =>
  move === "plunge" ||
  (move === "knack" && knack?.of === "miller" && knack.turning !== null)

/** The middle of it, from the feet of the hero. */
export const lampAt = (
  { angle, spin }: Pick<ChandelierCraft, "angle" | "spin">,
  reach: number,
) => {
  const far =
    (reach - HALF.x) * (NEAREST + (1 - NEAREST) * Math.sqrt(partOf({ spin })))
  return { x: Math.cos(angle) * far, y: Math.sin(angle) * DEEP - HANGS }
}

/** Where it is if it would be so far beside the hero, but for the walls. */
const short = (grid: Grid, from: number, far: number, y: number) => {
  const way = Math.sign(far)
  for (let on = 0; on < Math.abs(far); on += STEP) {
    const next = Math.min(Math.abs(far), on + STEP)
    if (isStoneAt(grid, from + way * (next + HALF.x / 2), y)) {
      return from + way * on
    }
  }
  return from + far
}

const boxAt = (x: number, y: number): Box => ({
  left: x - HALF.x,
  right: x + HALF.x,
  top: y - HALF.y,
  bottom: y + HALF.y,
})

/** It hangs beside the hero, wherever that looks. */
const rest = (state: ChandelierCraft, facing: number) => {
  const aim = facing > 0 ? 0 : Math.PI
  const by = Math.atan2(
    Math.sin(aim - state.angle),
    Math.cos(aim - state.angle),
  )
  state.angle += by * 0.16
}

export const chandelier: Way<ChandelierCraft> = {
  create: () => ({
    of: "chandelier",
    angle: 0,
    wasAngle: 0,
    spin: 0,
    slack: 0,
    isAtWall: false,
    isHeld: false,
    struck: [],
  }),
  begins(state, { hero }) {
    state.isHeld = hero.attackWait === 0
  },
  cuts(state, run) {
    const { hero, stats } = run
    const isWell =
      !state.isHeld &&
      partOf(state) > 0.2 &&
      Math.cos(state.angle) * hero.facing < 0
    const by = PUSH * (state.isHeld ? HELD : isWell ? WELL : 1)
    const spin = state.spin + by * hero.facing
    state.spin = Math.max(-FASTEST, Math.min(FASTEST, spin))
    const { x, y } = lampAt(state, stats.reach)
    const at = { x: hero.x + x, y: hero.y + y }
    const force = partOf(state)
    tellCraft(run, "chandelier", isWell ? "well" : "push", at, { force })
  },
  step(state, run) {
    const { hero, stats, rooms, at, step } = run
    state.wasAngle = state.angle
    state.angle += state.spin
    state.spin *= GOES_ON
    if (Math.abs(state.spin) < STILL) {
      state.spin = 0
      rest(state, hero.facing)
      return
    }
    // Drawn between two steps, it must not go all the way back round.
    if (Math.abs(state.angle) > FULL) {
      const round = Math.sign(state.angle) * FULL
      state.angle -= round
      state.wasAngle -= round
    }
    if (isInHand(hero)) return
    const lamp = lampAt(state, stats.reach)
    const y = hero.y + lamp.y
    const x = short(rooms[at].grid, hero.x, lamp.x, hero.y - HANGS)
    const part = partOf(state)
    state.slack = Math.abs(hero.x + lamp.x - x)
    if (state.slack > 0) {
      if (!state.isAtWall) {
        tellCraft(run, "chandelier", "wall", { x, y }, { force: part })
      }
      state.spin *= AFTER.wall
    }
    state.isAtWall = state.slack > 0
    if (part > CARRIES && !hero.isGrounded) hero.vy = Math.min(hero.vy, CARRIED)
    if (Math.abs(state.spin) < HURTS_FROM) return
    const box = boxAt(x, y)
    cutShots(run, box)
    state.struck = state.struck.filter(({ until }) => until > step)
    const known = state.struck.map(({ id }) => id)
    const struck = [...known]
    const hasHit = hitIn(run, box, () => stats.damage * (0.35 + 1.25 * part), {
      kind: "throw",
      struck,
      wayTo: (foe) => (foe.x < hero.x ? -1 : 1),
      pushTo: () => stats.push * (0.4 + 0.8 * part),
    })
    for (const id of struck.slice(known.length)) {
      state.struck.push({ id, until: step + AGAIN_STEPS })
    }
    if (hasHit) state.spin *= AFTER.hit
  },
  hurt(state) {
    state.spin *= AFTER.hurt
  },
}
