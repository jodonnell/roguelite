import { clamp } from "@/src/sim/between"
import { colorRoom } from "@/src/sim/color"
import { CELL } from "@/src/sim/grid"
import { startMove } from "@/src/sim/hero"
import { spillGold } from "@/src/sim/loot"
import type { Run } from "@/src/sim/state"
import { type Trap, type TrapKind, tell, turnTo } from "./trap"

/** One may be so far on its page before the pot tips over. */
const MARGIN = 2 * CELL
const WINDUP_STEPS = 56
const REST_STEPS = 70
/**
 * How fast it comes, as a part of how fast this hero runs: so it is as close behind
 * the slowest as behind the quickest. It takes its time with who is near, and hurries
 * after who is far ahead, so that one always hears it.
 */
const PACE = { near: 0.52, far: 1 }
const NEAR = 3 * CELL
const FAR = 9 * CELL
/** Once nobody is before it any more, it goes to the end of the page. */
const RUSH = 30
/** Where it has caught somebody it draws back, so far from them, and holds its breath. */
const BACK = 6 * CELL
const BACK_SPEED = 26
const HOLD_STEPS = 34
/** How fast it spits out who fell into it: higher than any of its pits is deep. */
const SPIT = 24
const SPIT_ASIDE = 7
const TICK_STEPS = 34
/** What lies on the last line for who gets there. */
const PRIZE = 30

const wideOf = ({ box }: Trap) => box.right - box.left
/** How far across its page something is, counted from where it has come from. */
const farAcross = ({ box, way }: Trap, x: number) =>
  way > 0 ? x - box.left : box.right - x
/** Its front, as a place in the room. */
export const edgeOf = ({ box, way }: Trap, at: number) =>
  way > 0 ? box.left + at : box.right - at
/** How high up it stands where it was spilled, if there are any pits for it. */
export const poolOf = ({ plan }: Pick<Trap, "plan">) =>
  plan.far ? plan.far[1] * CELL : null

/** It rises as it comes out, from so high on, and is over all of the page soon. */
const SWELL = 5 * CELL
export const RISES = 4 * CELL
export const crestOf = ({ box }: Trap, at: number) =>
  Math.max(
    box.top,
    box.bottom - SWELL - (box.bottom - box.top) * Math.min(1, at / RISES),
  )

const placeOf = (trap: Trap, run: Run) => ({
  x: edgeOf(trap, trap.at),
  y: run.hero.y - run.hero.height / 2,
})

/** Remembers on which ground the hero was last: there it is thrown back to. */
const noteGround = (trap: Trap, { hero }: Run) => {
  if (hero.isGrounded && hero.y !== trap.box.bottom)
    trap.order = [hero.x, hero.y]
}

const drown = (trap: Trap, run: Run) => {
  const room = run.rooms[run.at]
  for (const prop of room.props) {
    const far = farAcross(trap, prop.x)
    if (far < 0 || far > trap.at) continue
    room.props = room.props.filter((other) => other !== prop)
    tell(trap, run, "lost", { x: prop.x, y: prop.y - CELL / 2 })
  }
}

const dryUp = (trap: Trap, run: Run) => {
  trap.isSpent = true
  const { x, y, height } = run.hero
  const room = run.rooms[run.at]
  if (room.lostFoes === 0) {
    room.fallen = [{ x, y: y - height / 2 }]
    colorRoom(room)
  }
  spillGold(run, PRIZE, x, y - height)
  tell(trap, run, "solved", { x, y: y - height / 2 })
}

const goOn = (trap: Trap, run: Run) => {
  const far = farAcross(trap, run.hero.x)
  if (trap.goal > 0) {
    const back = Math.min(trap.goal, BACK_SPEED)
    trap.goal -= back
    trap.at = Math.max(0, trap.at - back)
    return
  }
  if (trap.count > 0) {
    trap.count -= 1
    return
  }
  const isGone = far < 0 || far > wideOf(trap)
  const lead = clamp((far - trap.at - NEAR) / (FAR - NEAR), 0, 1)
  const pace = PACE.near + (PACE.far - PACE.near) * lead
  const speed = isGone ? RUSH : pace * run.stats.speed
  trap.at = Math.min(wideOf(trap), trap.at + speed)
}

/**
 * Ink that was spilled over a page, and wipes out all that is written there: first the
 * line that one stands on. It comes from the side by which one came in, and is always
 * close behind, until one is in the other margin. There it dries up for good.
 * `at` is how far across it is, `goal` how far it still draws back, and `count` for how
 * long it waits after that.
 */
export const blot: TrapKind = {
  name: "Great Blot",
  damage: 8,
  foeDamage: 24,
  windup: WINDUP_STEPS,
  isMerciful: true,
  act(trap, run) {
    const { mood, moodSteps, box } = trap
    noteGround(trap, run)
    switch (mood) {
      case "idle": {
        if (trap.isSpent) break
        trap.at = 0
        trap.way = run.hero.x < (box.left + box.right) / 2 ? 1 : -1
        if (farAcross(trap, run.hero.x) > MARGIN) {
          turnTo(trap, run, "windup", 0, placeOf(trap, run))
        }
        break
      }
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        turnTo(trap, run, "strike", 0, placeOf(trap, run))
        break
      case "strike":
        goOn(trap, run)
        drown(trap, run)
        if (moodSteps % TICK_STEPS === 0) {
          tell(trap, run, "tick", placeOf(trap, run))
        }
        // It gives up as soon as one is over the line, or whoever runs on out of the
        // door would never know.
        if (farAcross(trap, run.hero.x) > wideOf(trap)) dryUp(trap, run)
        else if (trap.at < wideOf(trap)) break
        turnTo(trap, run, "rest", 0, placeOf(trap, run))
        break
      case "rest":
        if (moodSteps >= REST_STEPS) turnTo(trap, run, "idle")
        break
    }
  },
  harms(trap) {
    const { box, at } = trap
    const edge = edgeOf(trap, at)
    const pool = poolOf(trap)
    return [
      {
        ...box,
        top: crestOf(trap, at),
        left: Math.min(edge, trap.way > 0 ? box.left : box.right),
        right: Math.max(edge, trap.way > 0 ? box.left : box.right),
      },
      ...(pool === null ? [] : [{ ...box, top: pool }]),
    ]
  },
  onCatch(trap, run, harm) {
    const { hero, stats } = run
    if (stats.dashIsSafe && hero.move === "dash") return
    const far = farAcross(trap, hero.x)
    if (harm === 0) {
      // Who comes in from behind it is thrown out again.
      if (far < MARGIN && trap.at > far + 2 * MARGIN) {
        hero.vx = -trap.way * SPIT_ASIDE * 2
        return
      }
      trap.goal = Math.max(trap.goal, trap.at - (far - BACK))
      trap.count = HOLD_STEPS
      return
    }
    if (hero.move === "plunge") startMove(hero, "free")
    const [ground = hero.x] = trap.order
    hero.vx = clamp((ground - hero.x) / 20, -SPIT_ASIDE, SPIT_ASIDE)
    hero.vy = -SPIT
    hero.isGrounded = false
    hero.isJumping = false
    trap.count = HOLD_STEPS
  },
}
