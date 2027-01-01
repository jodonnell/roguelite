import { CELL, cellAt, type Grid, isThin } from "@/src/sim/grid"
import { launch, type Shot, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the Butlerfly has on his tray. Whatever is sent back to him he has to catch, and
 * with enough of it in his hands he can't keep a blow off any more.
 */

/** What he catches, and how much of his hands each of them fills. */
const HEAVY = { plate: 1, cloche: 2, pudding: 3 } as const
export type DishName = keyof typeof HEAVY
export const isDish = (look: ShotLook | undefined): look is DishName =>
  !!look && look in HEAVY

/** His hands are full, and he totters after the tower. */
const FULL = 3
/** And so much nobody can hold up. */
export const MOST = 6

/** It is never changed in place. */
export type Tray = Readonly<{
  /** The lowest first. */
  dishes: readonly DishName[]
  /** For how many steps he has caught nothing. */
  since: number
  /** His health as he fell, or as he rose into the air. */
  had: number
  /** What he did last, so that he does something else. */
  last: string
  /** How many towers have come down on him. */
  falls: number
  /** Which way the tower leans first. */
  leans: 1 | -1
  /** Whether he flicks his napkin at somebody over him. */
  isUpward: boolean
  /** Steps since he has pulled the cloth off the table. */
  bare: number
}>

const NO_TRAY: Tray = {
  dishes: [],
  since: 0,
  had: 0,
  last: "",
  falls: 0,
  leans: 1,
  isUpward: false,
  bare: 1e4,
}

export const trayOf = ({ tray = NO_TRAY }: Foe): Tray => tray

export const setTray = (foe: Foe, change: Partial<Tray>) => {
  foe.tray = { ...trayOf(foe), ...change }
}

export const loadOf = (foe: Foe): number =>
  trayOf(foe).dishes.reduce((sum, dish) => sum + HEAVY[dish], 0)

export const isFull = (foe: Foe) => loadOf(foe) >= FULL

/** So high each of them is in the tower. */
export const HIGH: Readonly<Record<DishName, number>> = {
  plate: 15,
  cloche: 46,
  pudding: 72,
}
export const towerOf = (foe: Foe): number =>
  trayOf(foe).dishes.reduce((sum, dish) => sum + HIGH[dish], 0)

export type Table = Readonly<{ left: number; right: number; y: number }>

/** The long table of his hall: the longest ledge that there is. */
export const tableIn = (grid: Grid): Table | null => {
  let found: Table | null = null
  grid.forEach((cells, row) => {
    const first = cells.findIndex(isThin)
    if (first < 0) return
    const last = cells.findLastIndex(isThin) + 1
    if (found && last - first <= (found.right - found.left) / CELL) return
    found = { left: first * CELL, right: last * CELL, y: row * CELL }
  })
  return found
}

/** He serves in the middle of the hall: this is the way there, if he is too near a wall. */
const CORNER = 6 * CELL
export const wayOutOfCorner = (foe: Foe, run: Run): -1 | 0 | 1 => {
  const wide = run.rooms[run.at].grid[0].length * CELL
  if (foe.x < CORNER) return 1
  return foe.x > wide - CORNER ? -1 : 0
}

/** Whether somebody stands on it. */
export const isOnTable = ({ hero, rooms, at }: Run): boolean => {
  const table = tableIn(rooms[at].grid)
  return !!table && hero.isGrounded && Math.abs(hero.y - table.y) < 4
}

/** China lies on the table for so long, and there is only room for so much of it. */
const LIES_STEPS = 560
const SETTINGS = 4

/** Whether this is his china, whole and on the table, for anybody to send back to him. */
export const isLaid = ({ look, isDown, isFriendly }: Shot) =>
  look === "plate" && !!isDown && !isFriendly

/** A plate that comes down on the table stays whole. */
export const layPlate = (run: Run, shot: Shot) => {
  const { x, y, wasY, vy } = shot
  if (shot.isFriendly || shot.isDown || vy <= 0) return
  const row = Math.floor(y / CELL)
  const { grid } = run.rooms[run.at]
  if (wasY > row * CELL || !isThin(cellAt(grid, Math.floor(x / CELL), row)))
    return
  const laid = run.shots.filter(isLaid)
  if (laid.length >= SETTINGS) {
    const [oldest] = laid
    run.shots = run.shots.filter((other) => other !== oldest)
  }
  Object.assign(shot, { isDown: true, gravity: 0, vx: 0, vy: 0, y: row * CELL })
  shot.lasts = shot.age + LIES_STEPS
  run.events.push({ type: "antic", foe: "butlerfly", what: "lays", x, y })
}

const SIZES = { plate: 54, broth: 60 } as const
const HURTS = { plate: 20, broth: 25 } as const
export const GRAVITY = 0.42

/** Sends one of them in a bow, so that it is there in so many steps. */
export const serve = (
  run: Run,
  look: keyof typeof SIZES,
  from: Readonly<{ x: number; y: number }>,
  to: Readonly<{ x: number; y: number }>,
  steps: number,
) =>
  launch(run, {
    look,
    size: SIZES[look],
    damage: HURTS[look],
    gravity: GRAVITY,
    ...from,
    vx: (to.x - from.x) / steps,
    vy: (to.y - from.y) / steps - (GRAVITY * steps) / 2,
  })
