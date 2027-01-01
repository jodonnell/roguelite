import { daze } from "./champions/bearing"
import { isAtTrick } from "./champions/champion"
import { type Box, boxOf, type Direction, overlaps } from "./body"
import type { Foe } from "./foes/foe"
import type { Cell } from "./grid"
import { hurtFoe, hurtHero } from "./hurt"
import type { Room, Run } from "./state"
import { kindOf } from "./stepFoes"
import { type TrapName, traps } from "./traps"
import {
  boxOfPlan,
  middleOf,
  tell,
  type Trap,
  type TrapKind,
  type TrapPlan,
} from "./traps/trap"

/** A trove is taken, and for so long the castle is beside itself. */
const DARE_STEPS = 900
const BLOW_FREEZE = 3
/** For so long a foe that is thrown up does nothing. */
const TOSSED_STEPS = 18
/** What is this heavy is hurt, but stays where it is. */
const STEADY_WEIGHT = 5
/** Handles have numbers below those of foes and jars, so many for each trap. */
const MOST_HANDLES = 8

export const trapKind = (name: TrapName): TrapKind => traps[name]

const createTrap = (plan: TrapPlan, id: number): Trap => ({
  kind: plan.kind,
  id,
  plan,
  box: boxOfPlan(plan),
  mood: "idle",
  moodSteps: -(plan.wait ?? 0),
  at: 0,
  wasAt: 0,
  way: plan.way ?? 1,
  goal: 0,
  count: 0,
  order: [],
  isSpent: false,
  isAsleep: !!plan.isDare,
  awakeSteps: 0,
  struck: [],
  hasCaught: false,
})

const lay = (trap: Trap, grid: Cell[][]) =>
  trapKind(trap.kind).lay?.(trap, grid)

export const createTraps = (
  plans: readonly TrapPlan[],
  grid: Cell[][],
): Trap[] => {
  const made = plans.map(createTrap)
  for (const trap of made) lay(trap, grid)
  return made
}

/**
 * Has them begin anew when somebody comes in, so that none is just about to strike.
 * What they have given away they don't give again.
 */
export const resetTraps = (room: Room) => {
  room.traps = room.traps.map(({ plan, id, order, isSpent }) => ({
    ...createTrap(plan, id),
    order,
    isSpent,
  }))
  for (const trap of room.traps) lay(trap, room.grid)
}

/** A trap that sleeps is woken when the trove is gone, and tires in the end. */
const isAwake = (trap: Trap, run: Run): boolean => {
  if (!trap.plan.isDare) return true
  if (trap.isSpent) return false
  const { props } = run.rooms[run.at]
  if (trap.isAsleep) {
    if (props.some(({ kind }) => kind === "trove")) return false
    trap.isAsleep = false
    tell(trap, run, "woke")
  }
  trap.awakeSteps += 1
  if (trap.awakeSteps < DARE_STEPS || trap.mood !== "idle") return true
  trap.isSpent = true
  return false
}

/**
 * Throws a foe up, which gives up whatever it was at, and its turn with it: two that
 * were at something together part. A champion at its trick stands
 * fast, and so does what is heavy.
 */
const toss = (foe: Foe, speed: number) => {
  if (isAtTrick(foe) || kindOf(foe.kind).weight >= STEADY_WEIGHT) return
  foe.vy = -speed
  foe.waited = 0
  daze(foe, TOSSED_STEPS, "idle")
}

const harm = (trap: Trap, run: Run) => {
  const kind = trapKind(trap.kind)
  const { again, tosses, isMerciful, onCatch } = kind
  if (again && trap.moodSteps % again === 0) trap.struck = []
  const harms = kind.harms(trap)
  for (const [i, box] of harms.entries()) {
    if (box.spares !== "hero" && overlaps(box, boxOf(run.hero))) {
      // Caught once is hurt once, however long it goes on.
      const by = { trap: trap.kind, isMerciful }
      if (!trap.hasCaught && hurtHero(run, kind.damage, middleOf(box), by))
        trap.hasCaught = true
      onCatch?.(trap, run, i)
    }
  }
  for (const foe of run.rooms[run.at].foes) {
    if (trap.struck.includes(foe.id)) continue
    const box = harms.find(
      (one) => one.spares !== "foes" && overlaps(one, boxOf(foe)),
    )
    if (!box) continue
    trap.struck.push(foe.id)
    hurtFoe(run, foe, kind.foeDamage, foe.x < middleOf(box) ? -1 : 1)
    if (tosses) toss(foe, tosses)
  }
}

export const stepTraps = (run: Run) => {
  const { traps: here, grid } = run.rooms[run.at]
  for (const trap of here) {
    trap.wasAt = trap.at
    if (!isAwake(trap, run)) continue
    trap.moodSteps += 1
    trapKind(trap.kind).act(trap, run)
    lay(trap, grid)
    if (trap.mood === "strike" && !run.ending) harm(trap, run)
  }
}

/** While all stands still, so do they. */
export const holdTraps = ({ traps: here }: Room) => {
  for (const trap of here) trap.wasAt = trap.at
}

/**
 * Hits what can be hit of the traps in a box, each once in a swing. Tells whether any
 * of it felt like a blow.
 */
export const hitTraps = (
  run: Run,
  box: Box,
  {
    struck,
    ...blow
  }: Readonly<{
    direction: Direction
    isPlunge: boolean
    /** What this blow has hit already, which is added to. */
    struck: number[]
  }>,
): boolean => {
  let isFelt = false
  for (const trap of run.rooms[run.at].traps) {
    if (trap.isAsleep) continue
    const { handles, onBlow } = trapKind(trap.kind)
    const boxes = handles?.(trap) ?? []
    boxes.forEach((handle, i) => {
      const id = -1 - trap.id * MOST_HANDLES - i
      if (struck.includes(id) || !overlaps(box, handle)) return
      struck.push(id)
      if (!onBlow?.(trap, run, { ...blow, handle: i })) return
      isFelt = true
      run.freeze = Math.max(run.freeze, BLOW_FREEZE)
      const x = middleOf(handle)
      tell(trap, run, "blow", { x, y: (handle.top + handle.bottom) / 2 })
    })
  }
  return isFelt
}
