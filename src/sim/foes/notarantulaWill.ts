import type { Box, Direction } from "@/src/sim/body"
import { clamp } from "@/src/sim/between"
import { CELL } from "@/src/sim/grid"
import type { Run } from "@/src/sim/state"
import type { Foe } from "./foe"

/*
 * What the Notarantula reads out: a page with a picture of what comes, and the seal of
 * whoever gets it. A blow turns it over, and then it is hers.
 */

export type ThingName = "bath" | "carpet" | "cat"
/** The last page of all has the three of them on it. */
export type PageName = ThingName | "all"
/** Whose face is on the seal. */
export type Heir = "hero" | "lord"

/** What she is reading out, and where that hangs. */
export type Page = Readonly<{ what: PageName; heir: Heir; x: number }>

/** Something that is left to somebody, as long as it is in the hall. */
export type Thing = Readonly<{
  name: ThingName
  heir: Heir
  x: number
  y: number
  wasX: number
  wasY: number
  /**
   * It is seen where it will come, comes, lies there, was sent back, or is held dear by
   * her to whom it came.
   */
  phase: "warns" | "comes" | "lies" | "back" | "held"
  /** Less than none as long as others come before it. */
  steps: number
  /** Which way it goes. */
  way: Direction
  /** Where it leaps or falls from, and to. */
  fromX: number
  fromY: number
  toX: number
  leaps: number
}>

/** It is never changed in place. */
export type Will = Readonly<{
  page: Page | null
  /** For how many steps the page has hung there. */
  age: number
  things: readonly Thing[]
  /** What she still does before she has to catch her breath. */
  row: readonly string[]
  /** Which row that was. */
  last: number
  /** How long she still holds on to what she was left. */
  holds: number
  /** How far blows in a row have her wig slip, from 0 to 1. Then she sees nothing. */
  slipped: number
  /** So many steps ago she was last hit, and her health then. */
  quiet: number
  had: number
  /** Where she has put her own seal on the floor, and how long ago. */
  print: Readonly<{ x: number; age: number }> | null
  /** Where the hero was when she looked up. */
  came: number
}>

export const NOTHING: Will = {
  page: null,
  age: 0,
  things: [],
  row: [],
  last: -1,
  holds: 0,
  slipped: 0,
  quiet: 0,
  had: 0,
  print: null,
  came: 0,
}

export const willOf = (foe: Foe): Will => foe.will ?? NOTHING
export const setWill = (foe: Foe, what: Partial<Will>) => {
  foe.will = { ...willOf(foe), ...what }
}

export const widthOf = ({ rooms, at }: Run) => rooms[at].grid[0].length * CELL

/** So high the lower edge of a page is over the floor, and how large it is. */
export const SHEET = { over: 56, width: 176, height: 226 }
/** The last page of all is as large as all that is on it. */
export const sizeOf = (what: PageName) => (what === "all" ? 1.32 : 1)

export const sheetBox = (foe: Foe, { x, what }: Page): Box => {
  const bottom = foe.homeY - SHEET.over
  const half = (SHEET.width / 2) * sizeOf(what)
  return {
    left: x - half,
    right: x + half,
    top: bottom - SHEET.height * sizeOf(what),
    bottom,
  }
}

/** She holds it out before her, and later behind her: so far it is from her then. */
const BEFORE = 120
const BEHIND = 180
/** And the last one is as far away from the hero as one can get in time. */
const AWAY = 400
const EDGE = 190

const placeFor = (foe: Foe, run: Run, what: PageName): number => {
  const wide = widthOf(run)
  const isIn = (x: number) => x > EDGE && x < wide - EDGE
  if (what === "all") {
    const beyond = run.hero.x + foe.facing * AWAY
    return isIn(beyond)
      ? beyond
      : clamp(foe.x - foe.facing * AWAY, EDGE, wide - EDGE)
  }
  const far = foe.cracks === 0 ? BEFORE : -BEHIND
  return clamp(foe.x + foe.facing * far, EDGE / 2, wide - EDGE / 2)
}

export const hangUp = (foe: Foe, run: Run, what: PageName) =>
  setWill(foe, {
    page: { what, heir: "hero", x: placeFor(foe, run, what) },
    age: 0,
  })

/** What she does by herself, for whoever shows it or lets it be heard. */
export const antic = (
  foe: Foe,
  run: Run,
  what: string,
  at: Readonly<{ x: number; y: number }> = {
    x: foe.x,
    y: foe.y - foe.height,
  },
) => {
  const { x, y } = at
  run.events.push({ type: "antic", foe: foe.kind, what, x, y })
}

export const notaryIn = ({ rooms, at }: Run): Foe | undefined =>
  rooms[at].foes.find(({ kind }) => kind === "notarantula")

/** The page that a blow turns over now. */
export const pageToTurn = (foe: Foe): Page | null => {
  const { page } = willOf(foe)
  return foe.mood === "windup" && page?.heir === "hero" ? page : null
}

/** Turns the page over: all that she is reading out is hers. */
export const turnOver = (foe: Foe, run: Run) => {
  const page = pageToTurn(foe)
  if (!page) return
  setWill(foe, {
    page: { ...page, heir: "lord" },
    things: willOf(foe).things.map((one) =>
      one.phase === "warns" ? { ...one, heir: "lord" } : one,
    ),
  })
  const { top, bottom } = sheetBox(foe, page)
  antic(foe, run, "turns", { x: page.x, y: (top + bottom) / 2 })
}
