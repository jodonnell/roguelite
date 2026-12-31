import { middleOf } from "@/src/sim/body"
import { CELL } from "@/src/sim/grid"
import { startMove } from "@/src/sim/hero"
import type { Run } from "@/src/sim/state"
import { arrive } from "./tug"
import { farBetween, tell, type Yarn } from "./yarn"

/*
 * She hangs on a needle that sticks over her, for as long as she holds the key after
 * the throw, and swings to and fro.
 */

/** It has to be so far over her. */
const LEAST_OVER = 1.5 * CELL
/** She reels herself in this fast, to this part of how long the thread was. */
const REELS = 9
const SHORTER = 0.62
const SHORTEST = 2.2 * CELL
const PULL_DOWN = 1.15
/** What the keys add to it, and what is lost in each step. */
const PUMP = 0.42
const KEEPS = 0.996
const FASTEST = 25
/** As she lets go she keeps her speed, and a little more. */
const FLING = 1.12
const FLING_UP = 5

/** Begins it, if she has held on since the throw. */
export const hangOn = (run: Run, yarn: Yarn) => {
  const { hero } = run
  const last = yarn.knots.at(-1)
  if (!yarn.isHeld || yarn.needle || yarn.pull || !last) return
  if (last.foe !== null || last.y > middleOf(hero).y - LEAST_OVER) return
  if (hero.move !== "free") return
  const { x, y } = last
  const length = farBetween(last, middleOf(hero))
  const shortest = Math.max(SHORTEST, length * SHORTER)
  yarn.pull = { kind: "swing", steps: 0, x, y, foe: null, length, shortest }
  hero.isJumping = false
  startMove(hero, "knack")
  tell(run, "hang", { x, y })
}

/** What gravity is about to add to this speed, as the rules of the hero have it. */
const fallOf = (vy: number) => (vy < 1 ? 1 : 1.35)

export const stepSwing = (run: Run, yarn: Yarn) => {
  const { hero } = run
  const { pull } = yarn
  if (pull?.kind !== "swing") return
  pull.steps += 1
  const { length = 0, shortest = 0 } = pull
  const isLeaping = hero.jumpWait > 0
  const isBusy = hero.attackWait > 0 || hero.dashWait * hero.dashes > 0
  if (!yarn.isHeld || isLeaping || isBusy) {
    arrive(run, yarn)
    hero.vx *= FLING
    if (isLeaping) hero.coyote = 2
    else hero.vy -= FLING_UP
    return
  }
  pull.length = Math.max(shortest, length - REELS)
  const { left, right } = hero.held
  const at = middleOf(hero)
  const to = {
    x: at.x + hero.vx * KEEPS + (Number(right) - Number(left)) * PUMP,
    y: at.y + hero.vy * KEEPS + PULL_DOWN,
  }
  const far = Math.max(1, farBetween(to, pull))
  // A thread holds, but doesn't push.
  const part = Math.min(1, pull.length / far)
  const vx = pull.x + (to.x - pull.x) * part - at.x
  const vy = pull.y + (to.y - pull.y) * part - at.y
  const slower = Math.min(1, FASTEST / Math.max(1, Math.hypot(vx, vy)))
  hero.vx = vx * slower
  hero.vy = vy * slower - fallOf(vy * slower)
  if (Math.abs(hero.vx) > 2) hero.facing = hero.vx < 0 ? -1 : 1
}
