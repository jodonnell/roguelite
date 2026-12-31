import type { Run } from "@/src/sim/state"
import { CELL } from "@/src/sim/grid"
import { boxOf, overlaps } from "@/src/sim/body"
import {
  around,
  farOf,
  isInside,
  tell,
  type Trap,
  type TrapKind,
  turnTo,
} from "./trap"

/** The thread is kept as places that are so far apart. */
export const GAP = 20
/** So much of it is between the hero and the needle. */
const LONG = 9 * CELL
/** And so much of it once it was reeled in. */
const REELED = 3 * CELL
/** One goes so far into the room before the thread is caught on a heel. */
const CAUGHT_AFTER = 3.5 * CELL
/** So much is known of it behind the needle, for when that is knocked back. */
const KEPT = 5 * CELL
const KNOCKED = 4 * CELL
const WINDUP_STEPS = 44
/** Once it is awake, it warns only for so long when it is pulled again. */
const TWITCH_STEPS = 18
const REEL_STEPS = 24
/** After so many steps without a pull it hangs still. */
const STILL_STEPS = 10
const SLACK = 40
const SPEED = 17
const REEL_SPEED = 24
export const HALF = 26
const CUSHION = 40

/** What `goal` says that it is at. */
const PULLED = 0
const REELING = 1
const HAS_PRICKED = 2

const lengthOf = ({ order }: Trap) => (order.length / 2 - 1) * GAP

/** A place on the thread, so far from the end of it that is kept. */
export const needleAt = ({ order }: Pick<Trap, "order">, at: number) => {
  const last = order.length / 2 - 1
  const far = Math.max(0, Math.min(last, at / GAP))
  const i = Math.min(Math.max(0, last - 1), Math.floor(far))
  const next = Math.min(last, i + 1)
  const part = far - i
  const mix = (a: number, b: number) => a + (b - a) * part
  return {
    x: mix(order[i * 2], order[next * 2]),
    y: mix(order[i * 2 + 1], order[next * 2 + 1]),
  }
}

const boxOfNeedle = (trap: Trap) => {
  const { x, y } = needleAt(trap, trap.at)
  return around(x, y, HALF)
}

/** Lays the thread on to where the hero is. */
const pull = (trap: Trap, { hero }: Run) => {
  const { order } = trap
  const to = { x: hero.x, y: hero.y - hero.height / 2 }
  for (;;) {
    const [x, y] = order.slice(-2)
    const [right, down] = [to.x - x, to.y - y]
    const far = Math.hypot(right, down)
    if (far < GAP) return
    order.push(x + (right / far) * GAP, y + (down / far) * GAP)
  }
}

/** Forgets what is far behind the needle. */
const forget = (trap: Trap) => {
  const count = Math.floor((trap.at - KEPT) / GAP)
  if (count <= 0) return
  trap.order = trap.order.slice(count * 2)
  trap.at -= count * GAP
  trap.wasAt -= count * GAP
}

const goHome = (trap: Trap, run: Run) => {
  const { x, y } = farOf(trap)
  trap.order = [x, y]
  trap.at = trap.wasAt = trap.count = 0
  trap.goal = PULLED
  if (trap.mood !== "idle") turnTo(trap, run, "idle", 0, { x, y })
}

const goOn = (trap: Trap, run: Run) => {
  const isReeling = trap.goal === REELING
  const wish = lengthOf(trap) - (isReeling ? REELED : LONG)
  const step = Math.min(isReeling ? REEL_SPEED : SPEED, wish - trap.at)
  if (step > 0) {
    trap.at += step
    trap.count = 0
    forget(trap)
    return
  }
  trap.count += 1
  if (!isReeling && trap.count < STILL_STEPS) return
  trap.goal = PULLED
  turnTo(trap, run, "rest", 0, needleAt(trap, trap.at))
}

/**
 * A darning needle as long as a sword. Its thread is caught on the heel of whoever
 * walks in, and then it comes along behind, on just the way that the hero took: so
 * nobody should go back on their own steps. A blow at its cushion reels it in all at
 * once, through whatever the thread was led around. While nobody pulls, it hangs still.
 */
export const needle: TrapKind = {
  name: "Darning Needle",
  damage: 13,
  foeDamage: 20,
  windup: WINDUP_STEPS,
  again: 30,
  act(trap, run) {
    const { hero } = run
    const { mood, moodSteps } = trap
    if (trap.goal === HAS_PRICKED || (mood === "idle" && moodSteps === 1))
      goHome(trap, run)
    if (trap.mood !== "idle" && isInside(run, trap.box)) pull(trap, run)
    switch (trap.mood) {
      case "idle":
        if (!isInside(run, trap.box)) break
        trap.count += Math.hypot(hero.x - hero.wasX, hero.y - hero.wasY)
        if (trap.count < CAUGHT_AFTER) break
        trap.count = 0
        turnTo(trap, run, "windup", 0, farOf(trap))
        break
      case "windup":
        if (moodSteps < WINDUP_STEPS) break
        trap.count = 0
        turnTo(trap, run, "strike", 0, needleAt(trap, trap.at))
        break
      case "strike": {
        goOn(trap, run)
        const isMet = overlaps(boxOfNeedle(trap), boxOf(hero))
        const isPricked =
          trap.mood === "strike" && isMet && hero.safeSteps === 0
        if (isPricked) trap.goal = HAS_PRICKED
        break
      }
      case "rest":
        if (lengthOf(trap) - LONG - trap.at < SLACK) break
        turnTo(
          trap,
          run,
          "windup",
          WINDUP_STEPS - TWITCH_STEPS,
          needleAt(trap, trap.at),
        )
        break
    }
  },
  harms: (trap) => [boxOfNeedle(trap)],
  /** Its cushion, and the needle itself once it is out of that. */
  handles(trap) {
    const { x, y } = farOf(trap)
    const cushion = around(x, y, CUSHION)
    const isOut = trap.mood === "strike" || trap.mood === "rest"
    return isOut ? [cushion, boxOfNeedle(trap)] : [cushion]
  },
  onBlow(trap, run, { handle }) {
    if (handle === 1) {
      trap.at = Math.max(0, trap.at - KNOCKED)
      trap.goal = PULLED
      const at = needleAt(trap, trap.at)
      turnTo(trap, run, "windup", WINDUP_STEPS - TWITCH_STEPS, at)
      return true
    }
    if (trap.goal === REELING) return true
    if (trap.order.length === 0) goHome(trap, run)
    pull(trap, run)
    trap.goal = REELING
    const from = WINDUP_STEPS - REEL_STEPS
    turnTo(trap, run, "windup", from, needleAt(trap, trap.at))
    tell(trap, run, "tick", farOf(trap))
    return true
  },
}
