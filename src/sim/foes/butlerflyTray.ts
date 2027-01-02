import { CELL, type Grid, isThin } from "@/src/sim/grid"
import { launch, type ShotLook } from "@/src/sim/shots"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the Butlerfly has on his hand, and what he serves. Each blow in a row has his tower
 * lean further, until it comes down on his own head.
 */

export type DishName = "plate" | "cloche" | "pudding"

/** What can be struck back at him, and is too large for a ladle. */
const DISHES: readonly ShotLook[] = ["plate", "tray", "pudding"]
export const isDish = (look: ShotLook | undefined) =>
  !!look && DISHES.includes(look)

/** It is never changed in place. */
export type Tray = Readonly<{
  /** His tower, the lowest first. */
  dishes: readonly DishName[]
  /** What is left of the row of attacks that he is in. */
  row: readonly string[]
  /** Which of his rows that was, so that the next is another. */
  last: number
  /** So much of all his health he has lost in blows that came one after the other. */
  shaken: number
  /** Steps since the last of them, and what he had after it. */
  quiet: number
  had: number
  /** How often he has hit back what is in the air between him and the hero. */
  rally: number
  /** He has thrown his tray, and is without it until that is over. */
  isBare: boolean
  /** Whether he flicks his napkin at somebody over him. */
  isUpward: boolean
  /** Steps since he has pulled the cloth off the table, or -1 as long as it is there. */
  bare: number
}>

const NO_TRAY: Tray = {
  dishes: [],
  row: [],
  last: -1,
  shaken: 0,
  quiet: 0,
  had: 0,
  rally: 0,
  isBare: false,
  isUpward: false,
  bare: -1,
}

export const trayOf = ({ tray = NO_TRAY }: Foe): Tray => tray

export const setTray = (foe: Foe, change: Partial<Tray>) => {
  foe.tray = { ...trayOf(foe), ...change }
}

/** So much of all his health in a row, and the tower falls. */
const HOLDS = 0.13
/** How far the tower leans, from 0 to 1, when it falls. */
export const leanOf = (foe: Foe) => Math.min(1, trayOf(foe).shaken / HOLDS)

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

/** Whether somebody stands on it. */
export const isOnTable = ({ hero, rooms, at }: Run): boolean => {
  const table = tableIn(rooms[at].grid)
  return !!table && hero.isGrounded && Math.abs(hero.y - table.y) < 4
}

/** So wide and high is what his dishes do to the floor, and it takes a moment to rise. */
const SPLASH = { size: 44, damage: 9, waits: 4 } as const
const splash = (aside: number) =>
  ({ ...SPLASH, aside, look: "splash", vx: 0, lasts: 24 }) as const
/** So fast the flames of the pudding run off to each side, and so long. */
const FLAMES_RUN = 9
const flames = (way: number) =>
  ({ ...SPLASH, aside: way * 40, look: "puddle", vx: way * FLAMES_RUN, lasts: 34 }) as const // prettier-ignore
/**
 * What they do where nobody has struck them: his soup splashes up and is gone, and the
 * flames of his pudding run out to both sides.
 */
export const SPILLS = {
  broth: [splash(-SPLASH.size), splash(0), splash(SPLASH.size)],
  pudding: [flames(-1), flames(1)],
}

const SIZES = { plate: 54, broth: 60, tray: 74, pudding: 84 } as const
const HURTS = { plate: 11, broth: 14, tray: 13, pudding: 16 } as const
const GRAVITY = 0.3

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
