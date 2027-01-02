import { type Box, boxOf, type Direction, overlaps } from "@/src/sim/body"
import { isStoneAt } from "@/src/sim/grid"
import type { Blow, Harm } from "@/src/sim/heroes/knacks/knack"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import { hurtFoe } from "@/src/sim/hurt"
import type { Foe } from "@/src/sim/foes/foe"
import type { Run } from "@/src/sim/state"
import {
  type DoorwardKnack,
  isDoorInHand,
  MIDDLE,
  type Place,
  tell,
} from "./door"

/*
 * What he does with the door in his hands. He opens it, and whoever is in front of
 * it is let in, and comes out behind him. There it doesn't get at him, as his door
 * is on his back.
 */

/** From him to whom he has let out. */
const OUT_ASIDE = 74
const OUT_UP = 26
const OUT_SPEED = 21
const OUT_RISE = 9
/** For how long it doesn't know where it is. */
const LOST_STEPS = 46
/** For how long it hits those that it meets, and how hard. */
const GUEST_STEPS = 26
const GUEST_DAMAGE = 0.7

const BACK_SAFE_STEPS = 26
const BACK_FREEZE = 4
const BACK_PUSH = 7

const outBehind = ({ hero }: Run): Place => ({
  x: hero.x - hero.facing * OUT_ASIDE,
  y: hero.y - OUT_UP,
})

/** Whether it fits out there. */
const hasWayOut = (run: Run, { width, height }: Foe) => {
  const { x, y } = outBehind(run)
  const { grid } = run.rooms[run.at]
  const half = width / 2
  return [-half, 0, half].every((aside) =>
    [1, height / 2, height].every((up) => !isStoneAt(grid, x + aside, y - up)),
  )
}

const isAhead = ({ hero }: Run, x: number) => (x - hero.x) * hero.facing > 0

export const canLetIn = (
  state: DoorwardKnack,
  run: Run,
  { kind, foe }: Readonly<Blow>,
) =>
  kind === "swing" &&
  isDoorInHand(run, state) &&
  !isHeavy(foe) &&
  isAhead(run, foe.x) &&
  hasWayOut(run, foe)

export const letIn = (state: DoorwardKnack, run: Run, foe: Foe) => {
  // It may have fallen by the blow itself.
  if (foe.health <= 0) return
  const { hero } = run
  tell(run, "let in", 0, { x: foe.x, y: hero.y })
  const at = outBehind(run)
  Object.assign(foe, { ...at, wasX: at.x, wasY: at.y })
  sendOut(state, run, foe, hero.facing > 0 ? -1 : 1)
}

/** Out it flies, over whoever is there. */
export const sendOut = (
  state: DoorwardKnack,
  run: Run,
  foe: Foe,
  way: Direction,
  carried = 0,
) => {
  foe.vx = way * OUT_SPEED
  foe.vy = -OUT_RISE
  foe.isGrounded = false
  foe.stunSteps = Math.max(foe.stunSteps, GUEST_STEPS)
  foe.dazedSteps = Math.max(foe.dazedSteps, LOST_STEPS)
  state.guests = state.guests.filter((guest) => guest.foe !== foe.id)
  state.guests.push({
    foe: foe.id,
    steps: 0,
    carried,
    damage: run.stats.damage * GUEST_DAMAGE,
    struck: [foe.id],
  })
  tell(run, "let out", 0.1, foe)
}

/** On its way out it falls over whoever is there. */
export const stepGuests = (state: DoorwardKnack, run: Run) => {
  if (state.guests.length === 0) return
  state.guests = state.guests.filter((guest) => stepGuest(run, guest))
}

/** Tells whether it still flies. */
const stepGuest = (run: Run, guest: DoorwardKnack["guests"][number]) => {
  const { foes } = run.rooms[run.at]
  const foe = foes.find(({ id }) => id === guest.foe)
  if (!foe || guest.steps >= GUEST_STEPS) return false
  guest.steps += 1
  const way = foe.vx < 0 ? -1 : 1
  if (guest.steps <= guest.carried && !foe.hitWall) foe.vx = way * OUT_SPEED
  const box = boxOf(foe)
  for (const other of foes) {
    if (guest.struck.includes(other.id) || !overlaps(box, boxOf(other))) {
      continue
    }
    guest.struck.push(other.id)
    hurtFoe(run, other, guest.damage, way, { kind: "knack" })
  }
  return true
}

/** Shots go in as well, and fly on behind him. They are his guests now. */
export const letShotsIn = (state: DoorwardKnack, run: Run) => {
  const { hero, stats, shots } = run
  if (!isDoorInHand(run, state)) return
  // It is open just before the swing comes that would cut them.
  const at = hero.moveSteps + 1 - stats.windup
  if (hero.move !== "swing" || at < -1 || at >= stats.active) return
  const far = hero.x + hero.facing * stats.reach
  const box: Box = {
    left: Math.min(hero.x, far),
    right: Math.max(hero.x, far),
    top: hero.y - hero.height,
    bottom: hero.y,
  }
  for (const shot of shots) {
    const comesIn = shot.vx * hero.facing < 0
    if (shot.isFriendly || !comesIn || !overlaps(box, boxOf(shot))) continue
    tell(run, "let in", 0, { x: shot.x, y: hero.y })
    const { x } = outBehind(run)
    Object.assign(shot, { x, wasX: x, isFriendly: true })
    tell(run, "let out", 0, { x, y: hero.y })
  }
}

/** The door on his back stops whatever comes from there, but not while he swings it. */
export const guardBack = (
  state: DoorwardKnack,
  run: Run,
  { by, fromX }: Harm,
): boolean => {
  const { hero } = run
  const isSwung = hero.move === "swing" && isDoorInHand(run, state)
  if (state.door || isSwung) return false
  if (typeof by === "string" || isAhead(run, fromX)) return false
  hero.safeSteps = BACK_SAFE_STEPS
  hero.vx = hero.facing * Math.max(BACK_PUSH, hero.vx * hero.facing)
  run.freeze = Math.max(run.freeze, BACK_FREEZE)
  const x = hero.x - hero.facing * (hero.width / 2)
  tell(run, "back", 0.1, { x, y: hero.y - MIDDLE })
  return true
}
