import { holdStill } from "./body"
import { doorPassed } from "./doors"
import { floorUnder } from "./finds/harm"
import { CELL } from "./grid"
import { nextIdIn } from "./room"
import { planOf } from "./rooms/plans"
import { type Door, gridWith } from "./rooms/template"
import type { Run } from "./state"

/*
 * The way from one part of the castle into the next. It is in the hall of the lord, on
 * the side that nobody has come in by, and opens once that lord has fallen.
 */

export type Way = Door & {
  /** Its number in the plan of the hall. */
  door: number
  /** For how many steps the lord has been gone. */
  age: number
  isOpen: boolean
}

/** First there is time to breathe, and then the wall opens. */
const OPENS_AFTER = 90
/** For how long one is on the way between two parts. */
const PASS_STEPS = 40

const planAt = ({ castle }: Run, room: number) =>
  planOf(castle.rooms[room].template)

/** Opens the doors by which one comes in here again, and one more. */
const reopen = (run: Run, more: readonly number[] = []) => {
  const plan = planAt(run, run.at)
  const used = run.castle.rooms[run.at].exits.map(({ door }) => door)
  const open = [...used, ...more].map((door) => plan.doors[door])
  run.rooms[run.at].grid = gridWith(plan, open)
}

/**
 * The lord of a hall is gone: one can leave it as one came, and what it sat on is in
 * the middle. Tells where that is.
 */
export const freeHall = (run: Run) => {
  reopen(run)
  const room = run.rooms[run.at]
  const x = (room.grid[0].length * CELL) / 2
  const y = floorUnder(room.grid, x, 2 * CELL)
  if (y === null) return null
  room.props.push({ kind: "hoard", id: nextIdIn(room), x, y, hits: 4 })
  return { x, y }
}

/** The side door of the lord's hall that leads nowhere in this part, by number. */
const doorOn = (run: Run): number => {
  const { boss } = run.castle
  const { exits } = run.castle.rooms[boss]
  return planAt(run, boss).doors.findIndex(
    ({ side }, i) =>
      (side === "left" || side === "right") &&
      exits.every(({ door }) => door !== i),
  )
}

/** The lord of this part has fallen, and there is another part behind it. */
export const beginWay = (run: Run) => {
  freeHall(run)
  const door = doorOn(run)
  if (door < 0) throw new Error("The hall of a lord needs a door at each side")
  const { side, box, screen } = planAt(run, run.at).doors[door]
  run.way = { door, side, box, screen, age: 0, isOpen: false }
  // Nothing that it has thrown hurts anybody any more.
  run.shots = run.shots.filter(({ isFriendly }) => isFriendly)
}

/** Whoever has fallen right before the way doesn't fly out of sight by it. */
const keepInSight = ({ hero }: Run, { side, box }: Way) => {
  const half = hero.width / 2
  const x =
    side === "left"
      ? Math.max(hero.x, box.left + half)
      : Math.min(hero.x, box.right - half)
  if (x !== hero.x) Object.assign(hero, { x, vx: 0 })
}

/** Opens the way when it is time, and sees whether the hero has gone through. */
export const stepWay = (run: Run) => {
  const { way, hero } = run
  if (way?.isOpen && run.ending && run.at === run.castle.boss) {
    keepInSight(run, way)
  }
  if (!way || run.ending) return
  way.age += 1
  if (way.age < OPENS_AFTER || run.at !== run.castle.boss) return
  if (!way.isOpen) {
    way.isOpen = true
    reopen(run, [way.door])
    const { left, right, top, bottom } = way.box
    const x = way.side === "left" ? right : left
    run.events.push({ type: "wayOpened", x, y: (top + bottom) / 2 })
  }
  if (doorPassed([way], hero) === 0) run.passing = 0
}

/** Plays a step between two parts, in which nothing happens but the way. */
export const stepPassing = (run: Run) => {
  if (run.passing === null) return
  run.passing += 1
  for (const body of [run.hero, ...run.shots, ...run.conjured]) holdStill(body)
}

export const isThrough = ({ passing }: Run): boolean =>
  passing !== null && passing >= PASS_STEPS
