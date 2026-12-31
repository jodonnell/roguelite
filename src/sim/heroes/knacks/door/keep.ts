import { isStoneAt } from "@/src/sim/grid"
import type { Foe } from "@/src/sim/foes/foe"
import { isHeavy } from "@/src/sim/heroes/knacks/yarn/heavy"
import type { Run } from "@/src/sim/state"
import { type Door, type DoorwardKnack, type Place, tell } from "./door"
import { sendOut } from "./letIn"

/*
 * The spare room: behind his door there is a room now, with three beds. Whoever is
 * slammed is locked up in it, until he comes out or they break out.
 */

export const BEDS = 3
/** They stay for so long, and so long before the end they hammer at the door. */
const STAY_STEPS = 330
export const RATTLE_STEPS = 100
const KNOCK_EVERY = 25
/** They leave in a hurry: nothing slows them down for so long. */
const CARRIED = 11

type Kept = DoorwardKnack["kept"][number]

export const isKept = ({ hero }: Run, { id }: Foe): boolean =>
  hero.knack?.of === "doorward" && hero.knack.kept.some(({ foe }) => foe === id)

/** For how long whoever has been in there longest will still stay. */
export const staysFor = ({ kept }: DoorwardKnack) =>
  STAY_STEPS - Math.max(0, ...kept.map(({ steps }) => steps))

const fitsAt = (run: Run, { width, height }: Foe, { x, y }: Place) => {
  const { grid } = run.rooms[run.at]
  return [-width / 2, 0, width / 2].every((aside) =>
    [2, height / 2, height].every((up) => !isStoneAt(grid, x + aside, y - up)),
  )
}

/** It is as if it weren't there. */
const hold = (foe: Foe, { x, y }: Place) => {
  Object.assign(foe, { x, y, wasX: x, wasY: y, vx: 0, vy: 0 })
  foe.heldSteps = 2
  foe.safeSteps = 2
}

/** Locks up those whom the door has just hit, as long as there is a bed. */
export const lockUp = (
  state: DoorwardKnack,
  run: Run,
  door: Door,
  struck: readonly number[],
) => {
  for (const foe of run.rooms[run.at].foes) {
    if (state.kept.length === BEDS) return
    if (!struck.includes(foe.id) || isHeavy(foe) || isKept(run, foe)) continue
    const { x, y } = foe
    state.kept.push({ foe: foe.id, steps: 0, x, y })
    tell(run, "lock up", 0, { x, y })
    hold(foe, door)
  }
}

const letGo = (run: Run, foe: Foe, { x, y }: Kept, door: Place) => {
  const at = fitsAt(run, foe, door) ? door : { x, y }
  Object.assign(foe, { x: at.x, y: at.y, wasX: at.x, wasY: at.y })
  foe.heldSteps = 0
  foe.safeSteps = 0
}

/** Those who are in there, and still are. */
const lodgers = (state: DoorwardKnack, run: Run) =>
  state.kept.flatMap((one) => {
    const foe = run.rooms[run.at].foes.find(({ id }) => id === one.foe)
    return foe ? [{ one, foe }] : []
  })

/** They have had enough, or he can't hold the door shut. */
export const breakOut = (state: DoorwardKnack, run: Run, door: Place) => {
  if (state.kept.length === 0) return
  for (const { one, foe } of lodgers(state, run)) letGo(run, foe, one, door)
  state.kept = []
  tell(run, "break out", 0.15, door)
}

/** Opens all rooms, and tells who is to fly out once he has come out. */
export const checkOut = (
  state: DoorwardKnack,
  run: Run,
  door: Place,
): Foe[] => {
  const all = lodgers(state, run)
  for (const { one, foe } of all) letGo(run, foe, one, door)
  state.kept = []
  return all.map(({ foe }) => foe)
}

/** Out with them, one to each side, over whoever is there. */
export const throwOut = (
  state: DoorwardKnack,
  run: Run,
  foes: readonly Foe[],
) => {
  foes.forEach((foe, i) => {
    if (foe.health > 0) sendOut(state, run, foe, i % 2 ? -1 : 1, CARRIED)
  })
  // They come from one place, and don't fall over each other.
  const all = foes.map(({ id }) => id)
  for (const guest of state.guests) {
    if (all.includes(guest.foe)) guest.struck = [...all]
  }
}

export const stepKept = (state: DoorwardKnack, run: Run, door: Door) => {
  if (state.kept.length === 0) return
  const all = lodgers(state, run)
  state.kept = all.map(({ one }) => one)
  for (const { one, foe } of all) {
    one.steps += 1
    hold(foe, door)
  }
  const left = staysFor(state)
  if (left <= 0) breakOut(state, run, door)
  else if (left <= RATTLE_STEPS && left % KNOCK_EVERY === 0) {
    tell(run, "rattle", 0, door)
  }
}
