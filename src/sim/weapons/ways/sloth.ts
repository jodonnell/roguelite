import { atan2Of, cosOf, sinOf } from "@/src/sim/angles"
import { type Box, boxOf, type Direction } from "@/src/sim/body"
import { floorUnder } from "@/src/sim/finds/harm"
import { CELL, cellAt, type Grid, isStoneAt, isThin } from "@/src/sim/grid"
import { type Hero, refresh, startMove } from "@/src/sim/hero"
import { hitIn } from "@/src/sim/hits"
import type { Run } from "@/src/sim/state"
import { awayFrom } from "@/src/sim/strike"
import { tellCraft, type Way } from "./way"

/*
 * The clingy sloth reaches up for whatever is overhead and holds on to it, and its
 * hero swings below on its long arm. Whoever is in the way is kicked, harder the
 * faster that goes. A jump lets go, and flies on as fast as it swung.
 */

type Hold = {
  /** What it holds on to, and how long its arm is, now and soon. */
  x: number
  y: number
  length: number
  goal: number
  /** From straight down, to the right, and by how much more in each step. */
  angle: number
  spin: number
  age: number
  /** For how many steps its hero has stood on something. */
  standing: number
}
export type SlothCraft = {
  of: "sloth"
  hold: Hold | null
  /** What it has just kicked, by number, and in which step it can again. */
  struck: { id: number; until: number }[]
}

/** Its hands are so high over the feet of the hero. */
export const HANDS = 100
/** Just enough for the halls of the lords, from their floor. */
const RANGE = 14.5 * CELL
/** After so many steps the blow that reached up is over, and both hands hold on. */
const HELD_STEPS = 5
const STEP = 10
/** Where it looks first, from straight up to where its hero goes. */
const LOOKS = [0.6, 0.45, 0.75, 0.3, 0.9, 0.15, 0, -0.3, -0.6]
const SHORTEST = 90
/** At its lowest, the hero is so far over the floor. */
const CLEAR = 40
const REELS = 8
const PULL = 1.5
/** How much one can lean into it, with how much speed it begins, and what it keeps. */
const LEAN = 0.5
const KICK_OFF = 9
const GOES_ON = 0.998
const FASTEST = 25
/** Off a wall it comes back with so much. */
const OFF_WALL = 0.45
const FLIES = 1.2
const FLIES_STEPS = 20
/** Slower than this it hurts nobody, and is hurt by whom it touches. */
export const KICKS_FROM = 6
const AROUND = 24
const AGAIN_STEPS = 22
const SAFE_STEPS = 14

const handOf = ({ x, y }: Pick<Hero, "x" | "y">) => ({ x, y: y - HANDS })

/** Whether there is still something to hold on to, right over this place. */
const isHeldAt = (grid: Grid, x: number, y: number) =>
  isStoneAt(grid, x, y - 2) ||
  isThin(cellAt(grid, Math.floor(x / CELL), Math.floor((y - 2) / CELL)))

/** What it would hold on to if it reached up now. */
export const findHold = (
  hero: Pick<Hero, "x" | "y" | "facing" | "held">,
  grid: Grid,
): Readonly<{ x: number; y: number; length: number; goal: number }> | null => {
  const hand = handOf(hero)
  const { left, right } = hero.held
  const way: number = left === right ? hero.facing : right ? 1 : -1
  for (const look of LOOKS) {
    const [aside, up] = [sinOf(look) * way * STEP, cosOf(look) * STEP]
    for (let i = 1; i * STEP <= RANGE; i += 1) {
      const x = hand.x + aside * i
      const y = hand.y - up * i
      if (y < 0) break
      if (!isHeldAt(grid, x, y)) continue
      // It holds on to what is overhead, and not to a wall.
      if (isStoneAt(grid, x, y + STEP)) break
      const under = Math.ceil((y - 2) / CELL) * CELL
      const at = isThin(
        cellAt(grid, Math.floor(x / CELL), Math.floor((y - 2) / CELL)),
      )
        ? under
        : y
      const floor = floorUnder(grid, x, hero.y - CELL / 2)
      const room = floor === null ? Infinity : floor - CLEAR - HANDS - at
      const length = Math.hypot(x - hand.x, at - hand.y)
      const goal = Math.min(room, length * 0.9)
      if (goal < SHORTEST) break
      return { x, y: at, length, goal }
    }
  }
  return null
}

/** Whether its hero asks it for the ceiling, whatever else an attack would do. */
export const isReachingUp = ({ hero, stats }: Run) =>
  stats.way === "sloth" &&
  hero.held.up &&
  !(hero.craft?.of === "sloth" && hero.craft.hold)

const mostSpeed = (length: number) =>
  Math.min(FASTEST, Math.sqrt(1.75 * PULL * length))

/** How fast its hero swings now, in pixels for each step. */
export const swingOf = ({ hold }: SlothCraft) =>
  hold ? Math.abs(hold.spin * hold.length) : 0

const letGo = (
  state: SlothCraft,
  run: Pick<Run, "events">,
  hero: Hero,
  what: string,
) => {
  if (!state.hold) return
  const force = swingOf(state) / FASTEST
  tellCraft(run, "sloth", what, handOf(hero), { force })
  state.hold = null
  hero.coyote = 0
}

/** One step on around what it holds on to. */
const swing = (hold: Hold, hero: Hero, grid: Grid) => {
  const hand = handOf(hero)
  const was = hold.angle
  // It may have been stopped by a wall, or by a floor.
  hold.angle = atan2Of(hand.x - hold.x, hand.y - hold.y)
  if (hold.age > 1 && Math.abs(hold.angle - was) * hold.length > 3) {
    hold.spin *= -OFF_WALL
  }
  const { left, right } = hero.held
  const lean = left === right ? 0 : right ? LEAN : -LEAN
  const pull = -PULL * sinOf(hold.angle) + lean * cosOf(hold.angle)
  hold.length = Math.max(
    hold.goal,
    Math.min(hold.length, Math.hypot(hand.x - hold.x, hand.y - hold.y)) - REELS,
  )
  const most = mostSpeed(hold.length) / hold.length
  const spin = (hold.spin + pull / hold.length) * GOES_ON
  hold.spin = Math.max(-most, Math.min(most, spin))
  hold.angle += hold.spin
  hero.vx = hold.x + sinOf(hold.angle) * hold.length - hand.x
  hero.vy = hold.y + cosOf(hold.angle) * hold.length - hand.y
  hold.age += 1
  hold.standing = hero.isGrounded ? hold.standing + 1 : 0
  return isHeldAt(grid, hold.x, hold.y) && hold.standing < 8
}

const kick = (state: SlothCraft, run: Run) => {
  const { hero, stats, step } = run
  state.struck = state.struck.filter(({ until }) => until > step)
  const speed = swingOf(state)
  if (speed < KICKS_FROM) return
  const { left, right, top, bottom } = boxOf(hero)
  const box: Box = {
    left: left - AROUND,
    right: right + AROUND,
    top,
    bottom: bottom + AROUND,
  }
  const part = speed / FASTEST
  const known = state.struck.map(({ id }) => id)
  const struck = [...known]
  const way: Direction = hero.vx < 0 ? -1 : 1
  const damage = stats.damage * (0.5 + 1.3 * part)
  const hasHit = hitIn(run, box, () => damage, {
    kind: "throw",
    struck,
    wayTo: speed > KICKS_FROM * 2 ? () => way : awayFrom(hero),
    pushTo: () => stats.push * (0.6 + part),
  })
  for (const id of struck.slice(known.length)) {
    state.struck.push({ id, until: step + AGAIN_STEPS })
  }
  if (!hasHit) return
  hero.safeSteps = Math.max(hero.safeSteps, SAFE_STEPS)
  const at = { x: hero.x + way * AROUND, y: hero.y - 30 }
  tellCraft(run, "sloth", "kicks", at, { force: part })
}

export const sloth: Way<SlothCraft> = {
  create: () => ({ of: "sloth", hold: null, struck: [] }),
  cuts(state, run) {
    const { hero, stats, rooms, at } = run
    if (!hero.isHigh) return
    const found = findHold(hero, rooms[at].grid)
    if (!found) {
      const up = { x: hero.x, y: hero.y - hero.height / 2 - stats.reach }
      if (!state.hold) tellCraft(run, "sloth", "misses", up)
      return
    }
    const hand = handOf(hero)
    const angle = atan2Of(hand.x - found.x, hand.y - found.y)
    const along = hero.vx * cosOf(angle) - hero.vy * sinOf(angle)
    const way = Math.sign(found.x - hand.x) || hero.facing
    const spin = (along + way * KICK_OFF) / found.length
    state.hold = { ...found, angle, spin, age: 0, standing: 0 }
    hero.isJumping = false
    hero.jumpWait = 0
    refresh(hero, stats)
    tellCraft(run, "sloth", "grabs", found)
  },
  tows(state, now) {
    const { hero, grid } = now
    const { hold } = state
    if (!hold) return
    const isBusy = hero.move !== "free" && hero.move !== "swing"
    if (isBusy || hero.held.down) {
      letGo(state, now, hero, "drops")
      return
    }
    if (hero.isJumping) {
      const speed = hold.spin * hold.length * FLIES
      hero.vx = speed * cosOf(hold.angle)
      hero.vy = Math.min(hero.vy, -speed * sinOf(hold.angle))
      hero.hopSteps = FLIES_STEPS
      letGo(state, now, hero, "flies")
      return
    }
    if (!swing(hold, hero, grid)) {
      letGo(state, now, hero, "drops")
      return
    }
    if (hold.age === HELD_STEPS && hero.move === "swing") {
      startMove(hero, "free")
    }
    hero.cling = 0
    // One can jump off it as if one stood.
    hero.coyote = 2
  },
  step(state, run) {
    if (state.hold) kick(state, run)
  },
  enteredRoom(state) {
    state.hold = null
  },
}
